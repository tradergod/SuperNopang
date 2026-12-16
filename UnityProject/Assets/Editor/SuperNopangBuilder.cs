#if UNITY_EDITOR
using System;
using System.IO;
using UnityEditor;
using UnityEditor.Build.Reporting;
using UnityEditor.SceneManagement;
using UnityEngine;
using UnityEngine.SceneManagement;

namespace SuperNopang.Editor
{
    /// <summary>
    /// CLI & Menu Android APK build script (DevilsPlan parity: SemVer versionCode + GameCI persistent signing).
    /// </summary>
    public static class SuperNopangBuilder
    {
        private static string GetCliArg(string flag)
        {
            var args = Environment.GetCommandLineArgs();
            for (int i = 0; i < args.Length - 1; i++)
                if (string.Equals(args[i], flag, StringComparison.OrdinalIgnoreCase))
                    return args[i + 1];
            return null;
        }

        private static string FirstNonEmpty(params string[] vals)
        {
            foreach (var v in vals)
                if (!string.IsNullOrWhiteSpace(v)) return v;
            return null;
        }

        private static int ComputeAndroidVersionCode(string version)
        {
            var parts = version.Split('.');
            int maj = parts.Length > 0 && int.TryParse(parts[0], out var a) ? a : 0;
            int min = parts.Length > 1 && int.TryParse(parts[1], out var b) ? b : 1;
            int pat = parts.Length > 2 && int.TryParse(parts[2], out var c) ? c : 0;
            return Math.Max(1, maj * 10000 + min * 100 + pat);
        }

        [MenuItem("Tools/SuperNopang/1. Setup Stage 1 Scene")]
        public static void SetupStage1Scene()
        {
            Scene scene = EditorSceneManager.NewScene(NewSceneSetup.DefaultGameObjects, NewSceneMode.Single);
            var cam = Camera.main;
            if (cam != null)
            {
                cam.orthographic = true;
                cam.orthographicSize = 5.4f;
                cam.backgroundColor = new Color(0.05f, 0.035f, 0.07f);
            }

            var gmObj = new GameObject("GameManager");
            gmObj.AddComponent<GameManager>();

            var bgObj = new GameObject("ParallaxBG_Stage1");
            var bgSr = bgObj.AddComponent<SpriteRenderer>();
            bgSr.sprite = AssetDatabase.LoadAssetAtPath<Sprite>("Assets/Art/Images/bg_stage1.jpg");
            bgSr.sortingOrder = -10;
            bgObj.transform.position = new Vector3(0f, 0f, 5f);
            bgObj.AddComponent<ParallaxBackground>();

            var heroObj = new GameObject("Nopang");
            var heroSr = heroObj.AddComponent<SpriteRenderer>();
            heroSr.sprite = AssetDatabase.LoadAssetAtPath<Sprite>("Assets/Art/Images/nopang_idle.png");
            heroSr.sortingOrder = 10;
            var ctrl = heroObj.AddComponent<NopangController>();
            ctrl.idleSprite = AssetDatabase.LoadAssetAtPath<Sprite>("Assets/Art/Images/nopang_idle.png");
            ctrl.run1Sprite = AssetDatabase.LoadAssetAtPath<Sprite>("Assets/Art/Images/nopang_run1.png");
            ctrl.run2Sprite = AssetDatabase.LoadAssetAtPath<Sprite>("Assets/Art/Images/nopang_run2.png");
            ctrl.jumpSprite = AssetDatabase.LoadAssetAtPath<Sprite>("Assets/Art/Images/nopang_jump.png");
            ctrl.slashSprite = AssetDatabase.LoadAssetAtPath<Sprite>("Assets/Art/Images/nopang_slash.png");
            ctrl.victorySprite = AssetDatabase.LoadAssetAtPath<Sprite>("Assets/Art/Images/nopang_victory.png");
            heroObj.transform.position = new Vector3(-4f, -1.5f, 0f);

            var groundCheck = new GameObject("GroundCheck");
            groundCheck.transform.SetParent(heroObj.transform);
            groundCheck.transform.localPosition = new Vector3(0f, -0.65f, 0f);
            ctrl.groundCheck = groundCheck.transform;

            var groundRoot = new GameObject("Stage1_Ground");
            var topTile = AssetDatabase.LoadAssetAtPath<Sprite>("Assets/Art/Images/tile_ground_top.png");
            for (int i = -10; i <= 30; i++)
            {
                var tile = new GameObject($"Tile_{i}");
                tile.transform.SetParent(groundRoot.transform);
                tile.transform.position = new Vector3(i * 1.0f, -3.6f, 0f);
                var sr = tile.AddComponent<SpriteRenderer>();
                sr.sprite = topTile;
                sr.sortingOrder = 2;
                tile.AddComponent<BoxCollider2D>();
            }

            var sysObj = new GameObject("WonderAndShopSystems");
            var wm = sysObj.AddComponent<WonderEventManager>();
            wm.nopang = ctrl;
            var sm = sysObj.AddComponent<ShopManager>();
            sm.nopang = ctrl;

            Directory.CreateDirectory("Assets/Scenes");
            EditorSceneManager.SaveScene(scene, "Assets/Scenes/Stage1_AshenCathedral.unity");
            AssetDatabase.Refresh();
            Debug.Log("[SuperNopang] Stage 1 Scene generated cleanly!");
        }

        [MenuItem("Tools/SuperNopang/2. Build Android APK")]
        public static void BuildAndroidApk()
        {
            SetupStage1Scene();

            string version = FirstNonEmpty(
                GetCliArg("-appVersion"),
                Environment.GetEnvironmentVariable("APP_VERSION"),
                Environment.GetEnvironmentVariable("VERSION"),
                "0.1.0");
            version = version.TrimStart('v', 'V');

            string outDir = Environment.GetEnvironmentVariable("APK_OUT_DIR");
            if (string.IsNullOrWhiteSpace(outDir))
                outDir = Path.GetFullPath(Path.Combine(Application.dataPath, "..", "builds"));
            Directory.CreateDirectory(outDir);

            string apkPath = Path.Combine(outDir, $"SuperNopang-Unity-v{version}.apk");

            PlayerSettings.companyName = "NopangWorld";
            PlayerSettings.productName = "Super Nopang";
            PlayerSettings.bundleVersion = version;
            PlayerSettings.Android.bundleVersionCode = ComputeAndroidVersionCode(version);
            PlayerSettings.defaultInterfaceOrientation = UIOrientation.LandscapeLeft;
            PlayerSettings.SetApplicationIdentifier(BuildTargetGroup.Android, "com.nopang.supernopang.unity");
            PlayerSettings.SetScriptingBackend(BuildTargetGroup.Android, ScriptingImplementation.IL2CPP);
            PlayerSettings.Android.targetArchitectures = AndroidArchitecture.ARM64;
            PlayerSettings.Android.minSdkVersion = AndroidSdkVersions.AndroidApiLevel26;
            EditorUserBuildSettings.buildAppBundle = false;

            string ksB64 = Environment.GetEnvironmentVariable("ANDROID_KEYSTORE_BASE64");
            string ksPass = Environment.GetEnvironmentVariable("ANDROID_KEYSTORE_PASS");
            string keyAlias = FirstNonEmpty(
                Environment.GetEnvironmentVariable("ANDROID_KEYALIAS_NAME"),
                Environment.GetEnvironmentVariable("ANDROID_KEY_ALIAS"));
            string keyPass = FirstNonEmpty(
                Environment.GetEnvironmentVariable("ANDROID_KEYALIAS_PASS"),
                Environment.GetEnvironmentVariable("ANDROID_KEY_PASS"),
                ksPass);
            string preDecodedKs = Path.GetFullPath(Path.Combine(Application.dataPath, "..", "release.keystore"));

            if ((!string.IsNullOrWhiteSpace(ksB64) || File.Exists(preDecodedKs)) &&
                !string.IsNullOrWhiteSpace(ksPass) && !string.IsNullOrWhiteSpace(keyAlias))
            {
                if (!string.IsNullOrWhiteSpace(ksB64))
                    File.WriteAllBytes(preDecodedKs, Convert.FromBase64String(ksB64));
                PlayerSettings.Android.useCustomKeystore = true;
                PlayerSettings.Android.keystoreName = preDecodedKs;
                PlayerSettings.Android.keystorePass = ksPass;
                PlayerSettings.Android.keyaliasName = keyAlias;
                PlayerSettings.Android.keyaliasPass = keyPass;
                Debug.Log($"[SuperNopangBuilder] Configured persistent release keystore (alias={keyAlias}).");
            }

            var opts = new BuildPlayerOptions
            {
                scenes = new[] { "Assets/Scenes/Stage1_AshenCathedral.unity" },
                locationPathName = apkPath,
                target = BuildTarget.Android,
                options = BuildOptions.None
            };
            BuildReport report = BuildPipeline.BuildPlayer(opts);
            if (report.summary.result != BuildResult.Succeeded)
            {
                if (Application.isBatchMode) EditorApplication.Exit(1);
                throw new Exception($"Unity Android APK Build Failed: {report.summary.result}");
            }
            Debug.Log($"[SuperNopangBuilder] SUCCESS: {apkPath}");
        }
    }
}
#endif
