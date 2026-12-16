using System;
using System.Collections;
using System.IO;
using UnityEngine;
using UnityEngine.Networking;

namespace SuperNopang.Update
{
    public sealed class AppUpdateManager : MonoBehaviour
    {
        public string RepoOwner = UpdateCheckerCore.DefaultOwner;
        public string RepoName = UpdateCheckerCore.DefaultRepo;

        public bool IsChecking { get; private set; }
        public bool IsDownloading { get; private set; }
        public UpdateCheckResult LastCheck { get; private set; }

        public event Action<UpdateCheckResult> OnCheckCompleted;
        public event Action<float, long, long> OnDownloadProgress;
        public event Action<bool, string> OnInstallTriggered;

        public string CurrentVersion => string.IsNullOrWhiteSpace(Application.version) ? "0.2.0" : Application.version;

        public void CheckForUpdates()
        {
            if (!IsChecking) StartCoroutine(CheckRoutine());
        }

        private IEnumerator CheckRoutine()
        {
            IsChecking = true;
            using (var req = UnityWebRequest.Get(UpdateCheckerCore.GetLatestReleaseApiUrl(RepoOwner, RepoName)))
            {
                req.SetRequestHeader("User-Agent", "SuperNopang-Unity-Updater");
                req.SetRequestHeader("Accept", "application/vnd.github+json");
                req.timeout = 12;
                yield return req.SendWebRequest();
                LastCheck = req.result == UnityWebRequest.Result.Success
                    ? UpdateCheckerCore.EvaluateGitHubReleaseJson(CurrentVersion, req.downloadHandler.text)
                    : new UpdateCheckResult { Success = false, CurrentVersion = CurrentVersion, ErrorMessage = req.error };
            }
            IsChecking = false;
            OnCheckCompleted?.Invoke(LastCheck);
        }

        public void DownloadAndInstall(ReleaseInfo release)
        {
            if (!IsDownloading && release != null && release.HasApk)
                StartCoroutine(DownloadAndInstallRoutine(release));
        }

        private IEnumerator DownloadAndInstallRoutine(ReleaseInfo release)
        {
            IsDownloading = true;
            string dir = GetUpdateDir();
            Directory.CreateDirectory(dir);
            string fileName = release.ApkFileName;
            string savePath = Path.Combine(dir, fileName);
            if (File.Exists(savePath)) File.Delete(savePath);

            using (var req = new UnityWebRequest(release.ApkDownloadUrl, UnityWebRequest.kHttpVerbGET))
            {
                req.downloadHandler = new DownloadHandlerFile(savePath) { removeFileOnAbort = true };
                req.SetRequestHeader("User-Agent", "SuperNopang-Unity-Updater");
                var op = req.SendWebRequest();
                while (!op.isDone)
                {
                    OnDownloadProgress?.Invoke(Mathf.Clamp01(req.downloadProgress), (long)req.downloadedBytes, release.ApkSizeBytes);
                    yield return null;
                }
                IsDownloading = false;
                if (req.result != UnityWebRequest.Result.Success)
                {
                    OnInstallTriggered?.Invoke(false, "다운로드 실패: " + req.error);
                    yield break;
                }
            }

            OnDownloadProgress?.Invoke(1f, release.ApkSizeBytes, release.ApkSizeBytes);
#if UNITY_ANDROID && !UNITY_EDITOR
            using (var up = new AndroidJavaClass("com.unity3d.player.UnityPlayer"))
            using (var act = up.GetStatic<AndroidJavaObject>("currentActivity"))
            using (var inst = new AndroidJavaClass("com.nopang.updater.ApkInstaller"))
            {
                string res = inst.CallStatic<string>("installApk", act, fileName);
                OnInstallTriggered?.Invoke(res == "OK", res);
            }
#else
            Application.OpenURL(release.HtmlUrl);
            OnInstallTriggered?.Invoke(true, "다운로드 완료: " + fileName);
#endif
        }

        private static string GetUpdateDir()
        {
#if UNITY_ANDROID && !UNITY_EDITOR
            using (var up = new AndroidJavaClass("com.unity3d.player.UnityPlayer"))
            using (var act = up.GetStatic<AndroidJavaObject>("currentActivity"))
            using (var inst = new AndroidJavaClass("com.nopang.updater.ApkInstaller"))
            {
                return inst.CallStatic<string>("getUpdateDirectory", act);
            }
#else
            return Path.Combine(Application.persistentDataPath, "updates");
#endif
        }
    }
}
