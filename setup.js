const { google } = require('googleapis');
const fs = require('fs');
const path = require('path');

// ============================================
// CONFIGURATION - UPDATE THESE VALUES
// ============================================
const CONFIG = {
  // Your GTM Account ID (find in GTM URL: accounts/XXXXXX)
  accountId: '6340096088',

  // Your GTM Container ID (find in GTM URL: containers/XXXXXXX)
  containerId: '244017482',

  // Path to your service account JSON key file
  keyFilePath: './service-account-key.json'
};

// ============================================
// TEMPLATE CODE
// ============================================
const TEMPLATE_DATA = `___INFO___

{
  "type": "TAG",
  "id": "my_complianz_consent_v2",
  "version": 1,
  "securityGroups": [],
  "displayName": "My Complianz Consent Mode v2",
  "brand": {
    "id": "custom",
    "displayName": "Custom"
  },
  "description": "Google Consent Mode v2 integration for Complianz Free plugin.",
  "containerContexts": [
    "WEB"
  ]
}


___TEMPLATE_PARAMETERS___

[
  {
    "type": "SELECT",
    "name": "mode",
    "displayName": "Mode",
    "selectItems": [
      { "value": "default", "displayValue": "Set Default Consent (use with Consent Initialization trigger)" },
      { "value": "update", "displayValue": "Update Consent (use with Complianz event triggers)" }
    ],
    "simpleValueType": true,
    "help": "Select 'Set Default Consent' for the initialization tag. Select 'Update Consent' for tags triggered by Complianz events."
  },
  {
    "type": "GROUP",
    "name": "defaultSettings",
    "displayName": "Default Consent Settings",
    "groupStyle": "ZIPPY_OPEN",
    "subParams": [
      {
        "type": "SELECT",
        "name": "defaultConsentMarketing",
        "displayName": "Default Marketing Consent",
        "selectItems": [
          { "value": "denied", "displayValue": "Denied" },
          { "value": "granted", "displayValue": "Granted" }
        ],
        "simpleValueType": true,
        "defaultValue": "denied",
        "help": "Default consent for ad_storage, ad_user_data, ad_personalization"
      },
      {
        "type": "SELECT",
        "name": "defaultConsentStatistics",
        "displayName": "Default Statistics Consent",
        "selectItems": [
          { "value": "denied", "displayValue": "Denied" },
          { "value": "granted", "displayValue": "Granted" }
        ],
        "simpleValueType": true,
        "defaultValue": "denied",
        "help": "Default consent for analytics_storage"
      },
      {
        "type": "SELECT",
        "name": "defaultConsentPreferences",
        "displayName": "Default Preferences Consent",
        "selectItems": [
          { "value": "denied", "displayValue": "Denied" },
          { "value": "granted", "displayValue": "Granted" }
        ],
        "simpleValueType": true,
        "defaultValue": "denied",
        "help": "Default consent for personalization_storage"
      },
      {
        "type": "CHECKBOX",
        "name": "ads_data_redaction",
        "checkboxText": "Enable ads_data_redaction",
        "simpleValueType": true,
        "defaultValue": true,
        "help": "When ad_storage is denied, ad click identifiers will be redacted."
      },
      {
        "type": "CHECKBOX",
        "name": "url_passthrough",
        "checkboxText": "Enable url_passthrough",
        "simpleValueType": true,
        "defaultValue": true,
        "help": "Pass ad click information through URLs for cookieless measurement."
      },
      {
        "type": "TEXT",
        "name": "wait_for_update",
        "displayName": "Wait for update (ms)",
        "simpleValueType": true,
        "defaultValue": 500,
        "valueValidators": [
          { "type": "POSITIVE_NUMBER" }
        ],
        "help": "Time in milliseconds to wait for consent update."
      }
    ],
    "enablingConditions": [
      { "paramName": "mode", "paramValue": "default", "type": "EQUALS" }
    ]
  },
  {
    "type": "GROUP",
    "name": "updateSettings",
    "displayName": "Consent Category to Grant",
    "groupStyle": "ZIPPY_OPEN",
    "subParams": [
      {
        "type": "SELECT",
        "name": "consentCategory",
        "displayName": "Category",
        "selectItems": [
          { "value": "marketing", "displayValue": "Marketing (ad_storage, ad_user_data, ad_personalization)" },
          { "value": "statistics", "displayValue": "Statistics (analytics_storage)" },
          { "value": "preferences", "displayValue": "Preferences (personalization_storage)" },
          { "value": "functional", "displayValue": "Functional (functionality_storage)" }
        ],
        "simpleValueType": true,
        "help": "Select the consent category to grant. Create one tag per category with the corresponding Complianz trigger."
      }
    ],
    "enablingConditions": [
      { "paramName": "mode", "paramValue": "update", "type": "EQUALS" }
    ]
  }
]


___SANDBOXED_JS_FOR_WEB_TEMPLATE___

const log = require('logToConsole');
const setDefaultConsentState = require('setDefaultConsentState');
const updateConsentState = require('updateConsentState');
const gtagSet = require('gtagSet');
const makeNumber = require('makeNumber');

if (data.mode === 'default') {
  const defaultConsent = {
    'ad_storage': data.defaultConsentMarketing === 'granted' ? 'granted' : 'denied',
    'ad_user_data': data.defaultConsentMarketing === 'granted' ? 'granted' : 'denied',
    'ad_personalization': data.defaultConsentMarketing === 'granted' ? 'granted' : 'denied',
    'analytics_storage': data.defaultConsentStatistics === 'granted' ? 'granted' : 'denied',
    'functionality_storage': 'granted',
    'personalization_storage': data.defaultConsentPreferences === 'granted' ? 'granted' : 'denied',
    'security_storage': 'granted',
    'wait_for_update': makeNumber(data.wait_for_update) || 500
  };

  setDefaultConsentState(defaultConsent);

  if (data.ads_data_redaction) {
    gtagSet('ads_data_redaction', true);
  }
  if (data.url_passthrough) {
    gtagSet('url_passthrough', true);
  }

  log('My Complianz v2: Default consent set', defaultConsent);

} else if (data.mode === 'update') {

  if (data.consentCategory === 'marketing') {
    updateConsentState({
      'ad_storage': 'granted',
      'ad_user_data': 'granted',
      'ad_personalization': 'granted'
    });
    log('My Complianz v2: Marketing consent granted');

  } else if (data.consentCategory === 'statistics') {
    updateConsentState({
      'analytics_storage': 'granted'
    });
    log('My Complianz v2: Statistics consent granted');

  } else if (data.consentCategory === 'preferences') {
    updateConsentState({
      'personalization_storage': 'granted'
    });
    log('My Complianz v2: Preferences consent granted');

  } else if (data.consentCategory === 'functional') {
    updateConsentState({
      'functionality_storage': 'granted'
    });
    log('My Complianz v2: Functional consent granted');
  }
}

data.gtmOnSuccess();


___WEB_PERMISSIONS___

[
  {
    "instance": {
      "key": {
        "publicId": "access_consent",
        "vpiId": "1"
      },
      "param": [
        {
          "key": "consentTypes",
          "value": {
            "type": 2,
            "listItem": [
              {
                "type": 3,
                "mapKey": [
                  { "type": 1, "string": "consentType" },
                  { "type": 1, "string": "read" },
                  { "type": 1, "string": "write" }
                ],
                "mapValue": [
                  { "type": 1, "string": "ad_storage" },
                  { "type": 8, "boolean": true },
                  { "type": 8, "boolean": true }
                ]
              },
              {
                "type": 3,
                "mapKey": [
                  { "type": 1, "string": "consentType" },
                  { "type": 1, "string": "read" },
                  { "type": 1, "string": "write" }
                ],
                "mapValue": [
                  { "type": 1, "string": "ad_user_data" },
                  { "type": 8, "boolean": true },
                  { "type": 8, "boolean": true }
                ]
              },
              {
                "type": 3,
                "mapKey": [
                  { "type": 1, "string": "consentType" },
                  { "type": 1, "string": "read" },
                  { "type": 1, "string": "write" }
                ],
                "mapValue": [
                  { "type": 1, "string": "ad_personalization" },
                  { "type": 8, "boolean": true },
                  { "type": 8, "boolean": true }
                ]
              },
              {
                "type": 3,
                "mapKey": [
                  { "type": 1, "string": "consentType" },
                  { "type": 1, "string": "read" },
                  { "type": 1, "string": "write" }
                ],
                "mapValue": [
                  { "type": 1, "string": "analytics_storage" },
                  { "type": 8, "boolean": true },
                  { "type": 8, "boolean": true }
                ]
              },
              {
                "type": 3,
                "mapKey": [
                  { "type": 1, "string": "consentType" },
                  { "type": 1, "string": "read" },
                  { "type": 1, "string": "write" }
                ],
                "mapValue": [
                  { "type": 1, "string": "functionality_storage" },
                  { "type": 8, "boolean": true },
                  { "type": 8, "boolean": true }
                ]
              },
              {
                "type": 3,
                "mapKey": [
                  { "type": 1, "string": "consentType" },
                  { "type": 1, "string": "read" },
                  { "type": 1, "string": "write" }
                ],
                "mapValue": [
                  { "type": 1, "string": "personalization_storage" },
                  { "type": 8, "boolean": true },
                  { "type": 8, "boolean": true }
                ]
              },
              {
                "type": 3,
                "mapKey": [
                  { "type": 1, "string": "consentType" },
                  { "type": 1, "string": "read" },
                  { "type": 1, "string": "write" }
                ],
                "mapValue": [
                  { "type": 1, "string": "security_storage" },
                  { "type": 8, "boolean": true },
                  { "type": 8, "boolean": true }
                ]
              }
            ]
          }
        }
      ]
    },
    "clientAnnotations": {
      "isEditedByUser": true
    },
    "isRequired": true
  },
  {
    "instance": {
      "key": {
        "publicId": "write_data_layer",
        "vpiId": "1"
      },
      "param": [
        {
          "key": "keyPatterns",
          "value": {
            "type": 2,
            "listItem": [
              { "type": 1, "string": "ads_data_redaction" },
              { "type": 1, "string": "url_passthrough" }
            ]
          }
        }
      ]
    },
    "clientAnnotations": {
      "isEditedByUser": true
    },
    "isRequired": true
  },
  {
    "instance": {
      "key": {
        "publicId": "logging",
        "vpiId": "1"
      },
      "param": [
        {
          "key": "environments",
          "value": {
            "type": 1,
            "string": "debug"
          }
        }
      ]
    },
    "isRequired": true
  }
]


___TESTS___

scenarios: []


___NOTES___

My Complianz Consent Mode v2 - For Complianz Free plugin.
`;

// ============================================
// TRIGGER DEFINITIONS
// ============================================
const TRIGGERS = [
  {
    name: 'Consent Initialization',
    type: 'consentInit'
  },
  {
    name: 'Complianz - Marketing',
    type: 'customEvent',
    customEventFilter: [
      {
        type: 'equals',
        parameter: [
          { type: 'template', key: 'arg0', value: '{{_event}}' },
          { type: 'template', key: 'arg1', value: 'cmplz_event_marketing' }
        ]
      }
    ]
  },
  {
    name: 'Complianz - Statistics',
    type: 'customEvent',
    customEventFilter: [
      {
        type: 'equals',
        parameter: [
          { type: 'template', key: 'arg0', value: '{{_event}}' },
          { type: 'template', key: 'arg1', value: 'cmplz_event_statistics' }
        ]
      }
    ]
  },
  {
    name: 'Complianz - Preferences',
    type: 'customEvent',
    customEventFilter: [
      {
        type: 'equals',
        parameter: [
          { type: 'template', key: 'arg0', value: '{{_event}}' },
          { type: 'template', key: 'arg1', value: 'cmplz_event_preferences' }
        ]
      }
    ]
  },
  {
    name: 'Complianz - Functional',
    type: 'customEvent',
    customEventFilter: [
      {
        type: 'equals',
        parameter: [
          { type: 'template', key: 'arg0', value: '{{_event}}' },
          { type: 'template', key: 'arg1', value: 'cmplz_event_functional' }
        ]
      }
    ]
  }
];

// ============================================
// TAG DEFINITIONS (will be linked after triggers are created)
// ============================================
const TAGS = [
  {
    name: 'Consent - Default',
    triggerName: 'Consent Initialization',
    parameter: [
      { type: 'template', key: 'mode', value: 'default' },
      { type: 'template', key: 'defaultConsentMarketing', value: 'denied' },
      { type: 'template', key: 'defaultConsentStatistics', value: 'denied' },
      { type: 'template', key: 'defaultConsentPreferences', value: 'denied' },
      { type: 'boolean', key: 'ads_data_redaction', value: 'true' },
      { type: 'boolean', key: 'url_passthrough', value: 'true' },
      { type: 'template', key: 'wait_for_update', value: '500' }
    ]
  },
  {
    name: 'Consent - Update Marketing',
    triggerName: 'Complianz - Marketing',
    parameter: [
      { type: 'template', key: 'mode', value: 'update' },
      { type: 'template', key: 'consentCategory', value: 'marketing' }
    ]
  },
  {
    name: 'Consent - Update Statistics',
    triggerName: 'Complianz - Statistics',
    parameter: [
      { type: 'template', key: 'mode', value: 'update' },
      { type: 'template', key: 'consentCategory', value: 'statistics' }
    ]
  },
  {
    name: 'Consent - Update Preferences',
    triggerName: 'Complianz - Preferences',
    parameter: [
      { type: 'template', key: 'mode', value: 'update' },
      { type: 'template', key: 'consentCategory', value: 'preferences' }
    ]
  },
  {
    name: 'Consent - Update Functional',
    triggerName: 'Complianz - Functional',
    parameter: [
      { type: 'template', key: 'mode', value: 'update' },
      { type: 'template', key: 'consentCategory', value: 'functional' }
    ]
  }
];

// ============================================
// MAIN SCRIPT
// ============================================
async function main() {
  console.log('🚀 Starting GTM Complianz Consent Mode v2 Setup...\n');

  // Validate config
  if (CONFIG.accountId === 'YOUR_ACCOUNT_ID' || CONFIG.containerId === 'YOUR_CONTAINER_ID') {
    console.error('❌ ERROR: Please update CONFIG with your GTM Account ID and Container ID');
    console.log('\nTo find your IDs:');
    console.log('1. Open Google Tag Manager');
    console.log('2. Look at the URL: https://tagmanager.google.com/#/container/accounts/XXXXXX/containers/XXXXXXX');
    console.log('3. Account ID is after "accounts/"');
    console.log('4. Container ID is after "containers/"');
    process.exit(1);
  }

  // Check for service account key
  if (!fs.existsSync(CONFIG.keyFilePath)) {
    console.error('❌ ERROR: Service account key file not found at:', CONFIG.keyFilePath);
    console.log('\nSee README.md for instructions on creating a service account.');
    process.exit(1);
  }

  // Initialize auth
  const auth = new google.auth.GoogleAuth({
    keyFile: CONFIG.keyFilePath,
    scopes: ['https://www.googleapis.com/auth/tagmanager.edit.containers']
  });

  const tagmanager = google.tagmanager({ version: 'v2', auth });
  const parent = `accounts/${CONFIG.accountId}/containers/${CONFIG.containerId}`;
  const workspacePath = `${parent}/workspaces/default`;

  try {
    // Get default workspace
    console.log('📂 Getting workspace...');
    const workspaces = await tagmanager.accounts.containers.workspaces.list({ parent });
    const workspace = workspaces.data.workspace[0];
    const wsPath = workspace.path;
    console.log(`   Using workspace: ${workspace.name}\n`);

    // Step 1: Create template
    console.log('📝 Creating template...');
    const templateResponse = await tagmanager.accounts.containers.workspaces.templates.create({
      parent: wsPath,
      requestBody: {
        name: 'My Complianz Consent Mode v2',
        templateData: TEMPLATE_DATA
      }
    });
    const template = templateResponse.data;
    console.log(`   ✅ Template created: ${template.name}\n`);

    // Step 2: Create triggers
    console.log('🎯 Creating triggers...');
    const triggerMap = {};

    for (const triggerDef of TRIGGERS) {
      const triggerBody = {
        name: triggerDef.name,
        type: triggerDef.type
      };

      if (triggerDef.customEventFilter) {
        triggerBody.customEventFilter = triggerDef.customEventFilter;
      }

      const triggerResponse = await tagmanager.accounts.containers.workspaces.triggers.create({
        parent: wsPath,
        requestBody: triggerBody
      });

      triggerMap[triggerDef.name] = triggerResponse.data.triggerId;
      console.log(`   ✅ Trigger created: ${triggerDef.name}`);
    }
    console.log('');

    // Step 3: Create tags
    console.log('🏷️  Creating tags...');
    const templateType = `cvt_${CONFIG.containerId}_${template.templateId}`;

    for (const tagDef of TAGS) {
      const triggerId = triggerMap[tagDef.triggerName];

      const tagResponse = await tagmanager.accounts.containers.workspaces.tags.create({
        parent: wsPath,
        requestBody: {
          name: tagDef.name,
          type: templateType,
          parameter: tagDef.parameter,
          firingTriggerId: [triggerId]
        }
      });

      console.log(`   ✅ Tag created: ${tagDef.name}`);
    }

    console.log('\n✨ Setup complete!');
    console.log('\nNext steps:');
    console.log('1. Open Google Tag Manager');
    console.log('2. Click Preview to test');
    console.log('3. Click Submit to publish');

  } catch (error) {
    console.error('\n❌ Error:', error.message);
    if (error.response) {
      console.error('Details:', JSON.stringify(error.response.data, null, 2));
    }
    process.exit(1);
  }
}

main();
