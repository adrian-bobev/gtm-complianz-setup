# GTM Complianz Consent Mode v2 - Automated Setup

This script automatically creates the template, triggers, and tags in your Google Tag Manager container(s).

## How It Works

You create **ONE central Google Cloud project** with a service account. Then you grant that service account access to any GTM container you want to manage. This way you can deploy to unlimited containers using the same setup.

```
┌─────────────────────────────────────┐
│   Google Cloud Project (ONE)        │
│   └── Service Account               │
│       └── service-account-key.json  │
└─────────────────────────────────────┘
                 │
                 │ Grant access to each GTM container
                 │
    ┌────────────┼────────────┬────────────┐
    ▼            ▼            ▼            ▼
┌────────┐  ┌────────┐  ┌────────┐  ┌────────┐
│ GTM #1 │  │ GTM #2 │  │ GTM #3 │  │ GTM #4 │
└────────┘  └────────┘  └────────┘  └────────┘
```

---

## Prerequisites

- Node.js 16+ installed
- A Google account

---

## One-Time Setup (Do This Once)

### Step 1: Create Google Cloud Project & Enable API

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Click **Select a project** → **New Project**
3. Name it something like: `GTM Deployment Tools`
4. Click **Create**
5. Make sure your new project is selected
6. Go to **APIs & Services** → **Library**
7. Search for **Tag Manager API**
8. Click **Enable**

### Step 2: Create Service Account

1. Go to **APIs & Services** → **Credentials**
2. Click **Create Credentials** → **Service Account**
3. Name: `gtm-deployer`
4. Click **Create and Continue**
5. Skip the optional steps, click **Done**
6. Click on the service account you just created
7. Go to **Keys** tab
8. Click **Add Key** → **Create new key**
9. Select **JSON**
10. Click **Create** (downloads the key file)
11. Rename the downloaded file to `service-account-key.json`
12. Move it to this folder (`gtm-complianz-setup/`)

**Important:** Save this JSON file securely. You'll use the same file for all deployments.

### Step 3: Note the Service Account Email

In the service account details, copy the email address. It looks like:
```
gtm-deployer@your-project-name.iam.gserviceaccount.com
```

You'll use this email to grant access to GTM containers.

---

## For Each GTM Container

### Step A: Grant Access to the Service Account

1. Open [Google Tag Manager](https://tagmanager.google.com/)
2. Select the container you want to set up
3. Go to **Admin** → **User Management** (under Container settings)
4. Click **+** (Add user)
5. Enter the service account email from Step 3
6. Set permission to **Edit** (or **Publish** for full access)
7. Click **Invite**

### Step B: Get Your GTM IDs

1. Look at the GTM URL for this container:
   ```
   https://tagmanager.google.com/#/container/accounts/123456/containers/7890123/workspaces/1
   ```
2. **Account ID** = `123456` (number after `accounts/`)
3. **Container ID** = `7890123` (number after `containers/`)

### Step C: Update Configuration

1. Open `setup.js` in a text editor
2. Update the CONFIG section:
   ```javascript
   const CONFIG = {
     accountId: '123456',        // Your Account ID
     containerId: '7890123',     // Your Container ID
     keyFilePath: './service-account-key.json'
   };
   ```
3. Save the file

### Step D: Run the Script

```bash
cd ~/Desktop/gtm-complianz-setup
npm install    # Only needed first time
npm run setup
```

### Step E: Verify & Publish

1. Open the GTM container
2. Verify the template, triggers, and tags were created
3. Click **Preview** to test
4. Click **Submit** to publish

---

## Deploying to Additional Containers

For each new container, repeat only steps A-E:

1. ✅ Grant service account access to the new GTM container
2. ✅ Get the Account ID and Container ID
3. ✅ Update `setup.js` with the new IDs
4. ✅ Run `npm run setup`
5. ✅ Verify and publish in GTM

**No need to create new projects or service accounts!**

---

## Summary

| Task | How Often |
|------|-----------|
| Create Google Cloud Project | Once |
| Create Service Account | Once |
| Download JSON key | Once |
| Grant access to GTM container | Per container |
| Update IDs in setup.js | Per container |
| Run script | Per container |

---

## Cost

**$0** - All services used are free:
- Google Cloud Project: Free
- Service Account: Free
- Tag Manager API: Free (50,000 requests/day)

---

## Troubleshooting

### "Permission denied" error
- Make sure the service account has **Edit** access in GTM User Management
- Double-check the service account email is correct

### "API not enabled" error
- Go to Google Cloud Console → APIs & Services → Library
- Search and enable "Tag Manager API"

### "Invalid credentials" error
- Make sure `service-account-key.json` is in this folder
- Check that the JSON file is valid (not corrupted)

### "Not found" error
- Verify the Account ID and Container ID are correct
- Make sure you're using numbers only (no letters or dashes)

---

## Files

```
gtm-complianz-setup/
├── package.json              # Dependencies
├── setup.js                  # Main script (edit CONFIG here)
├── service-account-key.json  # Your key (you add this)
└── README.md                 # This file
```
