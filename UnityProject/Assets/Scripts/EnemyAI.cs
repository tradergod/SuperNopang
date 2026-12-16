using UnityEngine;

namespace SuperNopang
{
    public enum EnemyKind { FallenImp, BoneKnight, EclipseGargoyle, ApostleBrute }

    [RequireComponent(typeof(Rigidbody2D), typeof(BoxCollider2D))]
    public class EnemyAI : MonoBehaviour
    {
        public EnemyKind kind = EnemyKind.FallenImp;
        public int maxHp = 2;
        public float moveSpeed = 2.4f;
        public int goldDrop = 15;
        public int scoreValue = 200;
        public bool canBeStomped = true;
        public bool isFlying = false;

        private int hp;
        private int dir = -1;
        private float baseY;
        private Rigidbody2D rb;
        private SpriteRenderer sr;

        private void Awake()
        {
            rb = GetComponent<Rigidbody2D>();
            sr = GetComponent<SpriteRenderer>();
            rb.freezeRotation = true;
        }

        private void Start()
        {
            hp = maxHp;
            baseY = transform.position.y;
            if (isFlying) rb.gravityScale = 0f;
        }

        private void FixedUpdate()
        {
            if (GameManager.Instance != null && GameManager.Instance.isPaused) return;
            if (isFlying)
            {
                float y = baseY + Mathf.Sin(Time.time * 3.5f) * 0.85f;
                rb.MovePosition(new Vector2(transform.position.x + dir * moveSpeed * Time.fixedDeltaTime, y));
            }
            else
            {
                rb.velocity = new Vector2(dir * moveSpeed, rb.velocity.y);
            }
            if (sr != null) sr.flipX = dir > 0;
        }

        public void TakeDamage(int amount, int knockDir)
        {
            hp -= amount;
            rb.AddForce(new Vector2(knockDir * 3.5f, 2.5f), ForceMode2D.Impulse);
            if (hp <= 0)
            {
                if (GameManager.Instance != null)
                {
                    GameManager.Instance.AddGold(goldDrop);
                    GameManager.Instance.AddScore(scoreValue);
                }
                Destroy(gameObject);
            }
        }

        private void OnCollisionEnter2D(Collision2D col)
        {
            var player = col.collider.GetComponent<NopangController>();
            if (player != null)
            {
                if (player.isGiantWonderForm)
                {
                    TakeDamage(99, player.facing);
                    return;
                }
                // Mario stomp check
                if (canBeStomped && col.contacts.Length > 0 && col.contacts[0].normal.y < -0.5f)
                {
                    var prb = player.GetComponent<Rigidbody2D>();
                    if (prb != null) prb.velocity = new Vector2(prb.velocity.x, 9.5f);
                    TakeDamage(2, 0);
                }
                else
                {
                    player.TakeDamage(1);
                }
            }
            else if (col.contacts.Length > 0 && Mathf.Abs(col.contacts[0].normal.x) > 0.6f)
            {
                dir = -dir;
            }
        }
    }
}
