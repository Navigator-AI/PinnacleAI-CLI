# System-Wide Installation - User Permissions Explained

## ❓ Will Users Have Permission Issues?

**Short answer: NO!** ✅

Users will **NOT** have any permission issues. Here's why:

---

## 🔐 How Linux Permissions Work

After system-wide installation, the binary will have these permissions:

```bash
$ ls -l /usr/local/bin/pinnacle
-rwxr-xr-x 1 root root 152345678 Jan  7 12:00 /usr/local/bin/pinnacle
#││││││││││
#│││││││││└─ Filename
#││││││││└── Owner: root
#│││││││└─── Group: root
#││││││└──── File size
#│││││└───── Last modified
#││││└────── Others permissions: r-x (read + execute) ← ALL USERS!
#│││└─────── Group permissions: r-x (read + execute)
#││└──────── Owner permissions: rwx (read + write + execute)
#│└───────── File type: - (regular file)
#└────────── Number of hard links
```

### Permission Breakdown:

| Permission | Owner (root) | Group (root) | **Others (ALL USERS)** |
| ---------- | ------------ | ------------ | ---------------------- |
| Read       | ✅ Yes       | ✅ Yes       | **✅ Yes**             |
| Write      | ✅ Yes       | ❌ No        | ❌ No                  |
| Execute    | ✅ Yes       | ✅ Yes       | **✅ Yes**             |

**Key Point**: The **Others** column has `r-x` (read + execute), which means:

- ✅ **ANY user on the system can READ the binary**
- ✅ **ANY user on the system can EXECUTE the binary**
- ❌ Only root can MODIFY the binary (security feature!)

---

## 👤 What Each User Can Do

### ✅ Users CAN:

1. **Run the binary**

   ```bash
   $ whoami
   john

   $ pinnacle --version
   1.0.201  # Works!✓

   $ pinnacle
   # Launches TUI successfully!✓
   ```

2. **Have their own configuration**

   ```bash
   # Each user gets their own config directory:
   /home/john/.config/pinnacle/      # John's config
   /home/alice/.config/pinnacle/     # Alice's config
   /home/bob/.config/pinnacle/       # Bob's config

   # Or:
   /home/john/.pinnacle/             # Alternative location
   ```

3. **Have their own API keys, sessions, themes**

   ```bash
   # John's setup
   ~/.config/pinnacle/pinnacle.jsonc   # John's config
   ~/.config/pinnacle/themes/          # John's custom themes
   ~/.pinnacle/sessions/               # John's sessions

   # Alice's setup (separate!)
   ~/.config/pinnacle/pinnacle.jsonc   # Alice's config (different API key)
   ~/.config/pinnacle/themes/          # Alice's themes
   ```

4. **Write files in their own home directory**

   ```bash
   # When pinnacle runs, it runs as the user who launched it
   $ whoami
   john

   $ pinnacle run "create a file"
   # Creates file owned by john, in john's directory

   $ ls -l ~/myfile.txt
   -rw-r--r-- 1 john john 123 Jan 7 12:00 myfile.txt
   #              ↑    ↑
   #              │    └─ Group: john
   #              └────── Owner: john (NOT root!)
   ```

### ❌ Users CANNOT:

1. **Modify the binary**

   ```bash
   $ whoami
   john

   $ echo "malicious code" > /usr/local/bin/pinnacle
   bash: /usr/local/bin/pinnacle: Permission denied  # Blocked!✓

   $ rm /usr/local/bin/pinnacle
   rm: cannot remove '/usr/local/bin/pinnacle': Permission denied  # Blocked!✓
   ```

2. **Install updates system-wide** (requires sudo)
   ```bash
   $ sudo bash install-system.sh  # Requires sudo to update
   ```

---

## 🏃 How It Works When a User Runs `pinnacle`

### Step-by-Step Process:

```bash
# 1. User john runs pinnacle
$ whoami
john

$ pinnacle

# 2. Linux executes the binary
#    - Reads: /usr/local/bin/pinnacle (allowed: r-x for others)
#    - Executes as: john (NOT as root!)
#    - Process owner: john
#    - Process group: john

# 3. Pinnacle CLI starts
#    - Runs with john's permissions
#    - Can read/write john's home directory: /home/john/
#    - Can create files owned by john
#    - Uses john's config: /home/john/.config/pinnacle/

# 4. All operations happen as john
#    - File creation: owned by john
#    - Network requests: from john's user context
#    - Config changes: saved to john's config directory
```

### Process Ownership:

```bash
$ whoami
john

$ pinnacle &
[1] 12345

$ ps aux | grep pinnacle
john  12345  0.1  2.3  /usr/local/bin/pinnacle
#↑                     ↑
#│                     └─ Binary location (owned by root)
#└─────────────────────── Process runs as john (NOT root!)
```

---

## 📊 Comparison: Per-User vs System-Wide

### Scenario: 5 users on the server

#### Per-User Installation (Current):

```
/home/user1/.pinnacle/bin/pinnacle  (152 MB, user1:user1)
/home/user2/.pinnacle/bin/pinnacle  (152 MB, user2:user2)
/home/user3/.pinnacle/bin/pinnacle  (152 MB, user3:user3)
/home/user4/.pinnacle/bin/pinnacle  (152 MB, user4:user4)
/home/user5/.pinnacle/bin/pinnacle  (152 MB, user5:user5)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Total disk usage: 760 MB
Updates required: 5 times (each user separately)
```

#### System-Wide Installation:

```
/usr/local/bin/pinnacle                (152 MB, root:root, 755 perms)

/home/user1/.config/pinnacle/          (configs only, ~1 MB)
/home/user2/.config/pinnacle/          (configs only, ~1 MB)
/home/user3/.config/pinnacle/          (configs only, ~1 MB)
/home/user4/.config/pinnacle/          (configs only, ~1 MB)
/home/user5/.config/pinnacle/          (configs only, ~1 MB)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Total disk usage: ~157 MB  (5x smaller!)
Updates required: 1 time (sudo update, all users get it)
```

---

## 🔒 Security Considerations

### ✅ Secure Aspects:

1. **Binary Protection**
   - Only root can modify `/usr/local/bin/pinnacle`
   - Users cannot inject malicious code
   - Updates require sudo (controlled)

2. **User Isolation**
   - Each user's config is separate
   - User A cannot read User B's API keys
   - Sessions are isolated per user

3. **Principle of Least Privilege**
   - Binary runs with user's permissions (not root)
   - Can only access what the user can access

### ⚠️ Things to Know:

1. **Updates**
   - Only admins (sudo access) can update the binary
   - Regular users must ask admin to update
   - **Solution**: Set up auto-update cron job (optional)

2. **First-Time Setup**
   - Each user needs to configure their own API keys
   - Each user runs `pinnacle` for first time to create config

---

## 🚀 Installation & Usage

### Admin Installs (One Time):

```bash
# Download and run system installer
sudo bash install-system.sh

# Installs to /usr/local/bin/pinnacle
# Sets permissions: 755 (rwxr-xr-x)
# Owner: root:root
```

### Users Can Immediately Use:

```bash
# User john (no sudo needed!)
$ pinnacle --version
1.0.201

$ pinnacle
# First run creates ~/.config/pinnacle/
# Prompts for API key
# All set!✓
```

---

## 📝 Example: Real-World Usage

### Admin (initial setup):

```bash
$ whoami
root

$ sudo bash install-system.sh
# Installs system-wide

$ ls -l /usr/local/bin/pinnacle
-rwxr-xr-x 1 root root 152345678 Jan 7 12:00 /usr/local/bin/pinnacle
```

### User 1 (developer):

```bash
$ whoami
developer1

$ pinnacle
# First run setup
Enter API key: sk-ant-...
Configuration saved to: /home/developer1/.config/pinnacle/

$ pinnacle run "build my app"
# Works!✓
# Files created owned by developer1
```

### User 2 (another developer):

```bash
$ whoami
developer2

$ pinnacle
# First run setup (separate config!)
Enter API key: sk-ant-...  # Different key!
Configuration saved to: /home/developer2/.config/pinnacle/

$ pinnacle run "test my code"
# Works!✓
# Files created owned by developer2
# Uses developer2's API key
# Cannot see developer1's sessions
```

---

## ❓ FAQ

### Q: Can users break the installation?

**A:** No. Users can only read and execute the binary. They cannot modify or delete it.

### Q: What if a user's config gets corrupted?

**A:** Only that user's config is affected. Other users are unaffected. User can delete `~/.config/pinnacle/` and reconfigure.

### Q: Can users see each other's API keys?

**A:** No. Each user's config is in their home directory with standard permissions (700 or 755). Other users cannot read it.

### Q: How do we update the binary?

**A:** Admin runs `sudo bash install-system.sh` again. All users immediately get the update.

### Q: What if `/usr/local/bin` is not in PATH?

**A:** Rare, but users can add to PATH or admin can add to `/etc/profile`:

```bash
echo 'export PATH="/usr/local/bin:$PATH"' | sudo tee -a /etc/profile
```

### Q: Does the binary need root privileges to run?

**A:** No! It runs with the user's permissions. Users don't need sudo to use pinnacle.

---

## ✅ Summary

**Users will NOT have permission issues because:**

1. ✅ Binary has **world-execute** permissions (755)
2. ✅ Any user can **read and execute** the binary
3. ✅ Binary **runs as the user**, not as root
4. ✅ Each user has their **own config** in their home directory
5. ✅ Config files are **owned by the user**, fully writable
6. ✅ No special permissions needed to use pinnacle

**The only limitation:**

- ❌ Users cannot update the binary (requires sudo)
- ✅ Solution: Admin updates once, all users benefit

---

**Bottom line**: This is the standard way Linux packages are installed system-wide (like `git`, `node`, `python`, etc.). It's secure, efficient, and users have full functionality without any permission issues! 🎉
