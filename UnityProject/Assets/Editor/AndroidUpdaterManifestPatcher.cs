#if UNITY_EDITOR && UNITY_ANDROID
using System.IO;
using System.Xml;
using UnityEditor.Android;
using UnityEngine;

namespace SuperNopang.Editor
{
    public sealed class AndroidUpdaterManifestPatcher : IPostGenerateGradleAndroidProject
    {
        public int callbackOrder => 99;

        public void OnPostGenerateGradleAndroidProject(string path)
        {
            string manifestPath = Path.Combine(path, "src", "main", "AndroidManifest.xml");
            if (!File.Exists(manifestPath)) return;

            var doc = new XmlDocument();
            doc.Load(manifestPath);
            const string androidNs = "http://schemas.android.com/apk/res/android";
            var nsMgr = new XmlNamespaceManager(doc.NameTable);
            nsMgr.AddNamespace("android", androidNs);

            var manifestNode = doc.SelectSingleNode("/manifest");
            if (manifestNode == null) return;

            if (doc.SelectSingleNode("/manifest/uses-permission[@android:name='android.permission.REQUEST_INSTALL_PACKAGES']", nsMgr) == null)
            {
                var perm = doc.CreateElement("uses-permission");
                perm.SetAttribute("name", androidNs, "android.permission.REQUEST_INSTALL_PACKAGES");
                manifestNode.AppendChild(perm);
            }

            var appNode = doc.SelectSingleNode("/manifest/application");
            if (appNode != null &&
                doc.SelectSingleNode("/manifest/application/provider[@android:name='com.nopang.updater.ApkFileProvider']", nsMgr) == null)
            {
                var provider = doc.CreateElement("provider");
                provider.SetAttribute("name", androidNs, "com.nopang.updater.ApkFileProvider");
                provider.SetAttribute("authorities", androidNs, "${applicationId}.apkprovider");
                provider.SetAttribute("exported", androidNs, "false");
                provider.SetAttribute("grantUriPermissions", androidNs, "true");
                appNode.AppendChild(provider);
            }

            doc.Save(manifestPath);
            Debug.Log("[SuperNopang] Patched AndroidManifest.xml with REQUEST_INSTALL_PACKAGES + ApkFileProvider.");
        }
    }
}
#endif
