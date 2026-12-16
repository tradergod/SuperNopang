using UnityEngine;

namespace SuperNopang
{
    public class WonderEventManager : MonoBehaviour
    {
        public WonderType activeType;
        public bool isWonderActive = false;
        public float wonderDuration = 25f;
        public SpriteRenderer eclipseSkyOverlay;
        public NopangController nopang;

        private float timer;

        public void ActivateWonder(WonderType type, string title, string desc)
        {
            activeType = type;
            isWonderActive = true;
            timer = wonderDuration;

            if (nopang != null)
            {
                nopang.isLowGravityWonder = (type == WonderType.LowGravityRush || type == WonderType.EclipseAscension);
                nopang.isGiantWonderForm = (type == WonderType.BerserkGiant);
            }
            GameManager.Instance?.ShowBanner($"✨ {title}", desc);
        }

        public void CollectWonderSeed(int stageIndex)
        {
            EndWonder();
            if (GameManager.Instance != null)
            {
                if (stageIndex >= 0 && stageIndex < GameManager.Instance.rpg.wonderSeeds.Length)
                    GameManager.Instance.rpg.wonderSeeds[stageIndex] = true;
                GameManager.Instance.AddGold(60);
                GameManager.Instance.AddScore(1200);
                GameManager.Instance.ShowBanner("🌟 원더 시드 획득!", "현실이 안정되며 보너스 +60G를 획득했습니다!");
            }
        }

        private void Update()
        {
            if (!isWonderActive) return;
            timer -= Time.deltaTime;
            if (eclipseSkyOverlay != null)
            {
                float alpha = 0.28f + 0.12f * Mathf.Sin(Time.time * 6f);
                eclipseSkyOverlay.color = new Color(0.75f, 0.18f, 0.92f, alpha);
            }
            if (timer <= 0f) EndWonder();
        }

        public void EndWonder()
        {
            isWonderActive = false;
            if (nopang != null)
            {
                nopang.isLowGravityWonder = false;
                nopang.isGiantWonderForm = false;
            }
            if (eclipseSkyOverlay != null)
            {
                eclipseSkyOverlay.color = new Color(0f, 0f, 0f, 0f);
            }
        }
    }

    public class ShopManager : MonoBehaviour
    {
        public NopangController nopang;

        public bool BuySwordUpgrade()
        {
            var rpg = GameManager.Instance.rpg;
            if (rpg.swordTier >= 3) return false;
            int price = rpg.swordTier == 1 ? 55 : 135;
            if (rpg.gold < price) return false;
            rpg.gold -= price;
            rpg.swordTier++;
            GameManager.Instance.NotifyHud();
            return true;
        }

        public bool BuyShieldUpgrade()
        {
            var rpg = GameManager.Instance.rpg;
            if (rpg.shieldTier >= 3) return false;
            int price = rpg.shieldTier == 1 ? 45 : 120;
            if (rpg.gold < price) return false;
            rpg.gold -= price;
            rpg.shieldTier++;
            GameManager.Instance.NotifyHud();
            return true;
        }

        public bool BuyArmorUpgrade()
        {
            var rpg = GameManager.Instance.rpg;
            if (rpg.armorTier >= 3) return false;
            int price = rpg.armorTier == 1 ? 60 : 145;
            if (rpg.gold < price) return false;
            rpg.gold -= price;
            rpg.armorTier++;
            nopang?.HealFull();
            GameManager.Instance.NotifyHud();
            return true;
        }

        public bool BuyBootsUpgrade()
        {
            var rpg = GameManager.Instance.rpg;
            if (rpg.bootsTier >= 3) return false;
            int price = rpg.bootsTier == 1 ? 50 : 125;
            if (rpg.gold < price) return false;
            rpg.gold -= price;
            rpg.bootsTier++;
            GameManager.Instance.NotifyHud();
            return true;
        }

        public bool BuyPotion()
        {
            var rpg = GameManager.Instance.rpg;
            if (rpg.gold < 20 || nopang == null || nopang.currentHp >= rpg.MaxHp) return false;
            rpg.gold -= 20;
            nopang.HealFull();
            return true;
        }
    }

    public class ParallaxBackground : MonoBehaviour
    {
        public Transform cameraTransform;
        [Range(0f, 1f)] public float parallaxFactor = 0.28f;
        private Vector3 startPos;

        private void Start()
        {
            startPos = transform.position;
            if (cameraTransform == null && Camera.main != null)
                cameraTransform = Camera.main.transform;
        }

        private void LateUpdate()
        {
            if (cameraTransform == null) return;
            float dist = cameraTransform.position.x * parallaxFactor;
            transform.position = new Vector3(startPos.x + dist, transform.position.y, transform.position.z);
        }
    }
}
