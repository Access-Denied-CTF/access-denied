# Phase 3 Database Setup — PhaseThree

## Database
- **ID:** `PhaseThree`
- **Name:** Phase Three

---

## Collection: `products`

### Attributes
| Key | Type | Size | Required | Default | Array |
|-----|------|------|----------|---------|-------|
| `fish_id` | string | 50 | yes | — | no |
| `name` | string | 100 | yes | — | no |
| `description` | string | 500 | yes | — | no |
| `price_per_kg` | integer | — | yes | — | no |
| `category` | string | 50 | yes | — | no |
| `depth_range` | string | 50 | yes | — | no |
| `available` | boolean | — | yes | true | no |
| `image_url` | string | 500 | no | — | no |

### Indexes
| Key | Type | Attributes | Orders |
|-----|------|------------|--------|
| `idx_fish_id` | unique | `fish_id` | ASC |

### Permissions
- Any: read
- Users: read
- No write from client (server-only via API key)

---

## Collection: `wallets`

### Attributes
| Key | Type | Size | Required | Default | Array |
|-----|------|------|----------|---------|-------|
| `entity_id` | string | 128 | yes | — | no |
| `entity_type` | string | 10 | yes | — | no |
| `balance` | integer | — | yes | — | no |
| `card_last_four` | string | 4 | yes | — | no |
| `card_holder` | string | 50 | yes | — | no |

### Indexes
| Key | Type | Attributes | Orders |
|-----|------|------------|--------|
| `idx_entity` | key | `entity_id`, `entity_type` | ASC, ASC |

### Permissions
- Users: read (via API key for write)
- Documents: read to owner entity only

---

## Collection: `orders`

### Attributes
| Key | Type | Size | Required | Default | Array |
|-----|------|------|----------|---------|-------|
| `entity_id` | string | 128 | yes | — | no |
| `entity_type` | string | 10 | yes | — | no |
| `fish_id` | string | 50 | yes | — | no |
| `fish_name` | string | 100 | yes | — | no |
| `quantity` | integer | — | yes | — | no |
| `total_cost` | integer | — | yes | — | no |

### Indexes
| Key | Type | Attributes | Orders |
|-----|------|------------|--------|
| `idx_entity` | key | `entity_id`, `entity_type` | ASC, ASC |
| `idx_fish` | key | `entity_id`, `fish_id` | ASC, ASC |

### Permissions
- Users: read (via API key for write)

---

## Collection: `checkout-sessions`

### Attributes
| Key | Type | Size | Required | Default | Array |
|-----|------|------|----------|---------|-------|
| `entity_id` | string | 128 | yes | — | no |
| `entity_type` | string | 10 | yes | — | no |
| `session_id` | string | 64 | yes | — | no |
| `active` | boolean | — | yes | true | no |

### Indexes
| Key | Type | Attributes | Orders |
|-----|------|------------|--------|
| `idx_entity` | key | `entity_id`, `entity_type` | ASC, ASC |
| `idx_session` | key | `session_id` | ASC |
| `idx_active` | key | `entity_id`, `active` | ASC, ASC |

### Permissions
- Users: read (via API key for write)

---

## Progress Database (existing: `fair`)

### Collection: `progress` (existing)
Phase 3 uses the existing `phase_3_status` field:
- `'locked'` → default, phase not accessible
- `'started'` → wallet created, store accessible
- `'completed'` → 8 types / 8 kg verified

`max_phase` is bumped to `3` on completion.

---

## Prize Claim Database — `forms`

### Database
- **ID:** `forms` (already created by user)
- **Name:** Forms

### Collection: `phase_three_prize`

#### Attributes
| Key | Type | Size | Required | Default | Array |
|-----|------|------|----------|---------|-------|
| `entity_id` | string | 128 | yes | — | no |
| `entity_type` | string | 10 | yes | — | no |
| `user_id` | string | 128 | yes | — | no |
| `email` | string | 320 | yes | — | no |
| `token` | string | 128 | yes | — | no |
| `submitted` | boolean | — | yes | false | no |
| `created_at` | integer | — | yes | — | no |
| `domain_name` | string | 64 | no | — | no |
| `domain_tld` | string | 10 | no | — | no |
| `personal_email` | string | 320 | no | — | no |
| `contact_type` | string | 20 | no | — | no |
| `contact_value` | string | 50 | no | — | no |
| `submitted_at` | integer | — | no | — | no |

#### Indexes
| Key | Type | Attributes | Orders |
|-----|------|------------|--------|
| `idx_token` | unique | `token` | ASC |
| `idx_entity` | key | `entity_id` | ASC |
| `idx_user` | key | `user_id` | ASC |

#### Permissions
- Collection-level: No read/write for any role (locked down)
- Document-level: Each row gets `Permission.read(Role.user(userId))` set at creation time
- Write: Server-only via API key
