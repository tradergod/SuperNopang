using System;
using UnityEngine;

namespace SuperNopang
{
    [RequireComponent(typeof(Rigidbody2D), typeof(BoxCollider2D))]
    public class BossMalakor : MonoBehaviour
    {
        public string bossTitle = "사도 군주 말라코르 (LORD MALAKOR)";
        public int maxHp = 46;
        public int currentHp = 46;
        public int phase = 1;
        public Transform playerTarget;
        public AudioSource audioSource;
        public AudioClip sfxRoar;

        public event Action<int, int, int> OnBossHpChanged;

        private Rigidbody2D rb;
        private SpriteRenderer sr;
        private float aiTimer = 1.6f;

        private void Awake()
        {
            rb = GetComponent<Rigidbody2D>();
            sr = GetComponent<SpriteRenderer>();
            rb.freezeRotation = true;
            currentHp = maxHp;
        }

        private void Update()
        {
            if (GameManager.Instance != null && GameManager.Instance.isPaused) return;
            if (playerTarget == null) return;

            int facing = playerTarget.position.x < transform.position.x ? -1 : 1;
            if (sr != null) sr.flipX = facing > 0;

            aiTimer -= Time.deltaTime;
            if (aiTimer <= 0f)
            {
                float roll = UnityEngine.Random.value;
                if (roll < 0.5f)
                {
                    // Demonic Leap Slam
                    rb.velocity = new Vector2(facing * 5.2f, 11.5f);
                    aiTimer = phase == 2 ? 1.5f : 2.1f;
                }
                else
                {
                    // Rush / Hellfire Charge
                    rb.velocity = new Vector2(facing * (phase == 2 ? 7.2f : 5.0f), rb.velocity.y);
                    aiTimer = phase == 2 ? 1.4f : 2.0f;
                }
            }
        }

        public void TakeDamage(int amount)
        {
            currentHp = Mathf.Max(0, currentHp - amount);
            if (phase == 1 && currentHp <= Mathf.RoundToInt(maxHp * 0.55f))
            {
                phase = 2;
                if (audioSource != null && sfxRoar != null) audioSource.PlayOneShot(sfxRoar);
                GameManager.Instance?.ShowBanner("🔥 페이즈 2 — 붉은 일식의 분노!", "말라코르가 진홍의 일식 권능을 해방한다!");
            }
            OnBossHpChanged?.Invoke(currentHp, maxHp, phase);

            if (currentHp <= 0)
            {
                GameManager.Instance?.TriggerVictory();
                Destroy(gameObject);
            }
        }

        private void OnCollisionEnter2D(Collision2D col)
        {
            var player = col.collider.GetComponent<NopangController>();
            if (player != null) player.TakeDamage(1);
        }
    }
}
