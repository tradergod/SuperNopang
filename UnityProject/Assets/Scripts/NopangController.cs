using UnityEngine;

namespace SuperNopang
{
    [RequireComponent(typeof(Rigidbody2D), typeof(BoxCollider2D))]
    public class NopangController : MonoBehaviour
    {
        [Header("Sprites (6 Extracted Poses)")]
        public Sprite idleSprite;
        public Sprite run1Sprite;
        public Sprite run2Sprite;
        public Sprite jumpSprite;
        public Sprite slashSprite;
        public Sprite victorySprite;

        [Header("Ground & Combat")]
        public LayerMask groundLayer;
        public Transform groundCheck;
        public float groundRadius = 0.16f;
        public AudioSource sfxSource;
        public AudioClip sfxJump, sfxSlash, sfxHurt, sfxShield, sfxFireball;

        public int currentHp = 6;
        public int facing = 1;
        public bool isGiantWonderForm = false;
        public bool isLowGravityWonder = false;

        // Touch / Keyboard inputs
        [HideInInspector] public float moveInput;
        [HideInInspector] public bool jumpHeld;
        private bool jumpQueued;
        private bool slashQueued;
        private bool magicQueued;

        private Rigidbody2D rb;
        private SpriteRenderer sr;
        private bool isGrounded;
        private float coyoteTimer;
        private float jumpBufferTimer;
        private int airJumpsLeft;
        private float invulnTimer;
        private float slashTimer;
        private float slashCooldown;
        private float animTimer;

        private void Awake()
        {
            rb = GetComponent<Rigidbody2D>();
            sr = GetComponent<SpriteRenderer>();
            rb.freezeRotation = true;
        }

        private void Start()
        {
            if (GameManager.Instance != null)
            {
                currentHp = GameManager.Instance.rpg.MaxHp;
            }
        }

        public void TriggerJumpPress() { jumpQueued = true; jumpHeld = true; }
        public void TriggerJumpRelease() { jumpHeld = false; }
        public void TriggerSlash() { slashQueued = true; }
        public void TriggerMagic() { magicQueued = true; }

        private void Update()
        {
            if (GameManager.Instance != null && GameManager.Instance.isPaused) return;

            // Keyboard fallback alongside Android Touch UI
            float kbX = Input.GetAxisRaw("Horizontal");
            if (Mathf.Abs(kbX) > 0.1f) moveInput = kbX;
            else if (!Input.touchSupported) moveInput = 0f;

            if (Input.GetButtonDown("Jump") || Input.GetKeyDown(KeyCode.Z)) TriggerJumpPress();
            if (Input.GetButtonUp("Jump") || Input.GetKeyUp(KeyCode.Z)) TriggerJumpRelease();
            if (Input.GetKeyDown(KeyCode.X) || Input.GetKeyDown(KeyCode.J)) TriggerSlash();
            if (Input.GetKeyDown(KeyCode.C) || Input.GetKeyDown(KeyCode.K)) TriggerMagic();

            if (invulnTimer > 0f) invulnTimer -= Time.deltaTime;
            if (slashTimer > 0f) slashTimer -= Time.deltaTime;
            if (slashCooldown > 0f) slashCooldown -= Time.deltaTime;

            UpdateVisuals();
        }

        private void FixedUpdate()
        {
            if (GameManager.Instance == null || GameManager.Instance.isPaused) return;
            var rpg = GameManager.Instance.rpg;
            float frenzyMult = GameManager.Instance.frenzyTimer > 0f ? 1.28f : 1f;

            isGrounded = groundCheck != null && Physics2D.OverlapCircle(groundCheck.position, groundRadius, groundLayer);
            if (isGrounded)
            {
                coyoteTimer = 0.11f;
                airJumpsLeft = (rpg.HasDoubleJump || isLowGravityWonder) ? 1 : 0;
            }
            else
            {
                coyoteTimer -= Time.fixedDeltaTime;
            }

            if (jumpQueued)
            {
                jumpBufferTimer = 0.13f;
                jumpQueued = false;
            }
            else
            {
                jumpBufferTimer -= Time.fixedDeltaTime;
            }

            // Horizontal movement
            float speed = rpg.MoveSpeed * frenzyMult * (isGiantWonderForm ? 1.2f : 1f);
            rb.velocity = new Vector2(moveInput * speed, rb.velocity.y);
            if (Mathf.Abs(moveInput) > 0.1f) facing = moveInput > 0 ? 1 : -1;

            // Jump execution (Mario Wonder variable jump + double jump)
            if (jumpBufferTimer > 0f)
            {
                if (coyoteTimer > 0f)
                {
                    rb.velocity = new Vector2(rb.velocity.x, rpg.JumpVelocity * (isLowGravityWonder ? 1.12f : 1f));
                    coyoteTimer = 0f;
                    jumpBufferTimer = 0f;
                    PlaySfx(sfxJump);
                }
                else if (airJumpsLeft > 0)
                {
                    rb.velocity = new Vector2(rb.velocity.x, rpg.JumpVelocity * 0.92f);
                    airJumpsLeft--;
                    jumpBufferTimer = 0f;
                    PlaySfx(sfxJump);
                }
            }
            if (!jumpHeld && rb.velocity.y > 4f)
            {
                rb.velocity = new Vector2(rb.velocity.x, rb.velocity.y * 0.88f);
            }

            rb.gravityScale = isLowGravityWonder ? 1.6f : 3.0f;

            if (slashQueued && slashCooldown <= 0f)
            {
                slashQueued = false;
                PerformSlash(rpg);
            }
            if (magicQueued)
            {
                magicQueued = false;
                PerformMagic(rpg);
            }
        }

        private void PerformSlash(NopangRpgState rpg)
        {
            slashTimer = 0.22f;
            slashCooldown = GameManager.Instance.frenzyTimer > 0f ? 0.22f : 0.30f;
            PlaySfx(sfxSlash);

            float reach = rpg.SwordRange * (isGiantWonderForm ? 1.55f : 1f);
            Vector2 center = (Vector2)transform.position + new Vector2(facing * (reach * 0.55f), 0.1f);
            Collider2D[] hits = Physics2D.OverlapBoxAll(center, new Vector2(reach, isGiantWonderForm ? 1.8f : 1.2f), 0f);
            int dmg = rpg.SwordAtk + (isGiantWonderForm ? 3 : 0);

            foreach (var h in hits)
            {
                var enemy = h.GetComponent<EnemyAI>();
                if (enemy != null) enemy.TakeDamage(dmg, facing);

                var boss = h.GetComponent<BossMalakor>();
                if (boss != null) boss.TakeDamage(dmg);
            }
        }

        private void PerformMagic(NopangRpgState rpg)
        {
            if (rpg.magicCount <= 0) return;
            rpg.magicCount--;
            PlaySfx(sfxFireball);
            GameManager.Instance.NotifyHud();

            // AoE Magic Burst in front of Nopang
            Vector2 center = (Vector2)transform.position + new Vector2(facing * 3.2f, 0.2f);
            Collider2D[] hits = Physics2D.OverlapBoxAll(center, new Vector2(6.0f, 3.0f), 0f);
            int dmg = rpg.magicType == MagicType.Thunder ? 4 : 3;
            foreach (var h in hits)
            {
                var enemy = h.GetComponent<EnemyAI>();
                if (enemy != null) enemy.TakeDamage(dmg, facing);
                var boss = h.GetComponent<BossMalakor>();
                if (boss != null) boss.TakeDamage(dmg);
            }
        }

        public bool TryBlockProjectile(Vector2 incomingVelocity)
        {
            var rpg = GameManager.Instance.rpg;
            bool fromFront = (incomingVelocity.x < 0f && facing > 0) || (incomingVelocity.x > 0f && facing < 0);
            if (fromFront && Random.value <= rpg.ShieldBlockChance)
            {
                PlaySfx(sfxShield);
                return true;
            }
            return false;
        }

        public void TakeDamage(int rawDamage)
        {
            if (invulnTimer > 0f || isGiantWonderForm) return;
            var rpg = GameManager.Instance.rpg;
            int dmg = Mathf.Max(1, Mathf.RoundToInt(rawDamage * (1f - rpg.DamageReduction)));
            currentHp = Mathf.Max(0, currentHp - dmg);
            invulnTimer = rpg.HasShieldReflect ? 1.55f : 1.15f;
            rb.velocity = new Vector2(-facing * 4.5f, 6.5f);
            PlaySfx(sfxHurt);
            GameManager.Instance.NotifyHud();

            if (currentHp <= 0)
            {
                GameManager.Instance.TriggerGameOver("노팡이 디아블로월드의 어둠에 쓰러졌습니다...");
            }
        }

        public void HealFull()
        {
            currentHp = GameManager.Instance.rpg.MaxHp;
            GameManager.Instance.NotifyHud();
        }

        private void UpdateVisuals()
        {
            if (sr == null) return;
            sr.flipX = facing < 0;
            float scale = isGiantWonderForm ? 1.55f : 1.0f;
            transform.localScale = new Vector3(scale, scale, 1f);

            if (invulnTimer > 0f)
            {
                Color c = sr.color;
                c.a = (Mathf.FloorToInt(Time.time * 16f) % 2 == 0) ? 0.45f : 1f;
                sr.color = c;
            }
            else
            {
                sr.color = Color.white;
            }

            animTimer += Time.deltaTime * (Mathf.Abs(rb.velocity.x) > 0.4f ? 9f : 3f);
            if (slashTimer > 0f && slashSprite != null) sr.sprite = slashSprite;
            else if (!isGrounded && jumpSprite != null) sr.sprite = jumpSprite;
            else if (Mathf.Abs(rb.velocity.x) > 0.4f && run1Sprite != null && run2Sprite != null)
                sr.sprite = (Mathf.FloorToInt(animTimer) % 2 == 0) ? run1Sprite : run2Sprite;
            else if (idleSprite != null) sr.sprite = idleSprite;
        }

        private void PlaySfx(AudioClip clip)
        {
            if (sfxSource != null && clip != null) sfxSource.PlayOneShot(clip);
        }
    }
}
