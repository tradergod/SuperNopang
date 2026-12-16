using System;
using System.Globalization;
using System.Text.RegularExpressions;

namespace SuperNopang.Update
{
    [Serializable]
    public sealed class ReleaseInfo
    {
        public string TagName;
        public string ReleaseName;
        public string ReleaseNotes;
        public string HtmlUrl;
        public string ApkFileName;
        public string ApkDownloadUrl;
        public long ApkSizeBytes;

        public bool HasApk => !string.IsNullOrEmpty(ApkDownloadUrl);
        public string ApkSizeMbText => ApkSizeBytes > 0
            ? (ApkSizeBytes / (1024.0 * 1024.0)).ToString("F2", CultureInfo.InvariantCulture) + " MB"
            : "크기 확인 중";
    }

    public sealed class UpdateCheckResult
    {
        public bool Success;
        public bool UpdateAvailable;
        public string CurrentVersion;
        public ReleaseInfo LatestRelease;
        public string ErrorMessage;
    }

    public static class UpdateCheckerCore
    {
        public const string DefaultOwner = "tradergod";
        public const string DefaultRepo = "SuperNopang";

        public static string GetLatestReleaseApiUrl(string owner = DefaultOwner, string repo = DefaultRepo) =>
            $"https://api.github.com/repos/{owner}/{repo}/releases/latest";

        public static (int Major, int Minor, int Patch) ParseSemVer(string version)
        {
            if (string.IsNullOrWhiteSpace(version)) return (0, 0, 0);
            string cleaned = version.Trim();
            if (cleaned.StartsWith("v", StringComparison.OrdinalIgnoreCase)) cleaned = cleaned.Substring(1);
            int dash = cleaned.IndexOf('-');
            if (dash >= 0) cleaned = cleaned.Substring(0, dash);
            string[] parts = cleaned.Split('.');
            int maj = parts.Length > 0 && int.TryParse(parts[0], out int a) ? a : 0;
            int min = parts.Length > 1 && int.TryParse(parts[1], out int b) ? b : 0;
            int pat = parts.Length > 2 && int.TryParse(parts[2], out int c) ? c : 0;
            return (maj, min, pat);
        }

        public static int CompareSemVer(string a, string b)
        {
            var va = ParseSemVer(a);
            var vb = ParseSemVer(b);
            if (va.Major != vb.Major) return va.Major.CompareTo(vb.Major);
            if (va.Minor != vb.Minor) return va.Minor.CompareTo(vb.Minor);
            return va.Patch.CompareTo(vb.Patch);
        }

        public static bool IsNewerVersion(string currentVersion, string latestTag) =>
            CompareSemVer(currentVersion, latestTag) < 0;

        public static int ComputeAndroidVersionCode(string version)
        {
            var (maj, min, pat) = ParseSemVer(version);
            int code = maj * 10000 + min * 100 + pat;
            return code > 0 ? code : 1;
        }

        public static UpdateCheckResult EvaluateGitHubReleaseJson(string currentVersion, string json)
        {
            if (string.IsNullOrWhiteSpace(json))
                return new UpdateCheckResult { Success = false, CurrentVersion = currentVersion, ErrorMessage = "빈 응답" };

            string tag = ExtractJsonString(json, "tag_name");
            if (string.IsNullOrEmpty(tag))
                return new UpdateCheckResult { Success = false, CurrentVersion = currentVersion, ErrorMessage = "태그 없음" };

            string apkName = "", apkUrl = "";
            long apkSize = 0;
            int assetsIdx = json.IndexOf("\"assets\"", StringComparison.Ordinal);
            if (assetsIdx >= 0)
            {
                string chunk = json.Substring(assetsIdx);
                var urlMatch = Regex.Match(chunk, "\"browser_download_url\"\\s*:\\s*\"([^\"]+\\.apk)\"", RegexOptions.IgnoreCase);
                if (urlMatch.Success)
                {
                    apkUrl = urlMatch.Groups[1].Value;
                    int ws = Math.Max(0, urlMatch.Index - 1200);
                    string win = chunk.Substring(ws, urlMatch.Index - ws);
                    var nm = Regex.Matches(win, "\"name\"\\s*:\\s*\"([^\"]+\\.apk)\"", RegexOptions.IgnoreCase);
                    if (nm.Count > 0) apkName = nm[nm.Count - 1].Groups[1].Value;
                    var sm = Regex.Matches(win, "\"size\"\\s*:\\s*(\\d+)");
                    if (sm.Count > 0 && long.TryParse(sm[sm.Count - 1].Groups[1].Value, out long sz)) apkSize = sz;
                }
            }

            var info = new ReleaseInfo
            {
                TagName = tag,
                ReleaseName = ExtractJsonString(json, "name"),
                ReleaseNotes = ExtractJsonString(json, "body").Replace("\\n", "\n"),
                HtmlUrl = ExtractJsonString(json, "html_url"),
                ApkFileName = string.IsNullOrEmpty(apkName) ? $"SuperNopang-{tag}.apk" : apkName,
                ApkDownloadUrl = apkUrl,
                ApkSizeBytes = apkSize
            };

            return new UpdateCheckResult
            {
                Success = true,
                CurrentVersion = currentVersion,
                LatestRelease = info,
                UpdateAvailable = IsNewerVersion(currentVersion, tag) && info.HasApk
            };
        }

        private static string ExtractJsonString(string json, string key)
        {
            var m = Regex.Match(json, $"\"{Regex.Escape(key)}\"\\s*:\\s*\"((?:[^\"\\\\]|\\\\.)*)\"");
            return m.Success ? m.Groups[1].Value : "";
        }
    }
}
