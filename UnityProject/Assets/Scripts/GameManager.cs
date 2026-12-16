using System;
using UnityEngine;

namespace SuperNopang
{
    public enum MagicType { Fireball, Thunder }
    public enum ShopType { Blacksmith, Tavern, Arcane }
    public enum WonderType { LowGravityRush, BerserkGiant, EclipseAscension }

    [Serializable]
    public class NopangRpgState
    {
        public int gold = 35;
        public int score = 0;
        public int swordTier = 1;  // 1: Short Sword, 2: Broadsword, 3: Dragonslayer
        public int shieldTier = 1; // 1: Buckler, 2: Kite Shield, 3: Aegis of Dawn
        public int armorTier = 1;  // 1: Cloak, 2: Chainmail, 3: Berserker Plate
        public int bootsTier = 1;  // 1: Leather, 2: Swift Greaves, 3: Winged Sabatons
        public int magicCount = 4;
        public MagicType magicType = MagicType.Fireball;
        public bool[] wonderSeeds = new bool[3];

        public int SwordAtk => swordTier == 1 ? 1 : (swordTier == 2 ? 2 : 4);
        public float SwordRange => swordTier == 1 ? 1.1f : (swordTier == 2 ? 1.45f : 1.85f);
        public bool HasSwordWave => swordTier >= 3;

        public float ShieldBlockChance => shieldTier == 1 ? 0.65f : 1.0f;
        public bool HasShieldReflect => shieldTier >= 3;

        public int MaxHp => armorTier == 1 ? 6 : (armorTier == 2 ? 8 : 10);
        public float DamageReduction => armorTier == 1 ? 0f : (armorTier == 2 ? 0.25f : 0.5f);

        public float MoveSpeed => bootsTier == 1 ? 5.2f : (bootsTier == 2 ? 6.2f : 7.0f);
        public float JumpVelocity => bootsTier == 1 ? 11.2f : (bootsTier == 2 ? 12.1f : 12.7f);
        public bool HasDoubleJump => bootsTier >= 3;
    }

    public class GameManager : MonoBehaviour
    {
        public static GameManager Instance { get; private set; }

        public NopangRpgState rpg = new NopangRpgState();
        public int currentStageIndex = 0;
        public float stageTimeLeft = 240f;
        public float frenzyTimer = 0f;
        public bool isPaused = false;
        public bool isGameOver = false;

        public event Action OnHudChanged;
        public event Action<string, string> OnBannerRequested;
        public event Action<string> OnGameOver;
        public event Action OnStageClear;
        public event Action OnVictory;

        private void Awake()
        {
            if (Instance != null && Instance != this)
            {
                Destroy(gameObject);
                return;
            }
            Instance = this;
            DontDestroyOnLoad(gameObject);
            Application.targetFrameRate = 60;
            Screen.orientation = ScreenOrientation.LandscapeLeft;
        }

        private void Update()
        {
            if (isPaused || isGameOver) return;
            if (frenzyTimer > 0f) frenzyTimer -= Time.deltaTime;

            stageTimeLeft -= Time.deltaTime;
            if (stageTimeLeft <= 0f)
            {
                TriggerGameOver("시간 초과! 붉은 일식이 대륙을 완전히 삼켰습니다.");
            }
            NotifyHud();
        }

        public void AddGold(int amount)
        {
            rpg.gold += amount;
            rpg.score += amount * 10;
            NotifyHud();
        }

        public void AddScore(int pts)
        {
            rpg.score += pts;
            NotifyHud();
        }

        public void ShowBanner(string title, string subtitle)
        {
            OnBannerRequested?.Invoke(title, subtitle);
        }

        public void NotifyHud() => OnHudChanged?.Invoke();

        public void SetPaused(bool paused)
        {
            isPaused = paused;
            Time.timeScale = paused ? 0f : 1f;
        }

        public void CompleteStage()
        {
            rpg.gold += 45;
            rpg.score += 1000 + Mathf.RoundToInt(stageTimeLeft * 5f);
            NotifyHud();
            OnStageClear?.Invoke();
        }

        public void TriggerVictory()
        {
            rpg.gold += 300;
            rpg.score += 5000;
            NotifyHud();
            OnVictory?.Invoke();
        }

        public void TriggerGameOver(string reason)
        {
            isGameOver = true;
            SetPaused(true);
            OnGameOver?.Invoke(reason);
        }
    }
}
