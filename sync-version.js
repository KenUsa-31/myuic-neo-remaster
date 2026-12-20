const plist = require('plist');
const { readFileSync, writeFileSync, existsSync } = require('fs');
const { join } = require('path');
const { execSync } = require("child_process");
const { parse: parseEnv } = require('dotenv');
const stringifyEnv = require('dotenv-stringify');

const package_json = require('./package.json');

function gitValue(command, fallback) {
    try {
        return execSync(command, { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim();
    } catch {
        return fallback;
    }
}

const info = {
    APP_VERSION_NAME: (() => {
        const buildCommit = process.env.VERCEL_GIT_COMMIT_SHA?.slice(0, 7)
            || gitValue('git rev-parse --short HEAD', 'local');
        return package_json.version + '-' + buildCommit;
    })(),
    APP_VERSION_CODE: gitValue('git rev-list --first-parent --count origin/master', '0'),
    APP_BUILD_DATE: (() => {
        const date = new Date();
        return `${date.getFullYear()}-${(date.getMonth() + 1).toString().padStart(2, '0')}-${date.getDate().toString().padStart(2, '0')}`;
    })()
}

// Get .env
const filesToLookFor = ['.env']
if (process.env.NODE_ENV) {
    filesToLookFor.unshift(`.env.${process.env.NODE_ENV}`);
}

/** @type {Record<string, any>} */
let existingEnvData = {};
let envToUse = '.env';

for (const name of filesToLookFor) {
    const path = join(__dirname, name);
    if (existsSync(path)) {
        existingEnvData = parseEnv(readFileSync(path));
        envToUse = name;
        break;
    }
}

// converted to array to preserve entry orders
const envEntries = Object.entries(existingEnvData).map(en => ({ name: en[0], value: en[1] ?? null }));

// Set dotenv
function replaceEnvEntry(name, value) {
    const idx = envEntries.findIndex(n => n.name == name);
    if (idx == -1) {
        envEntries.push({ name, value });
        return;
    }

    envEntries[idx] = { ...envEntries[idx], value };
}

replaceEnvEntry('VITE_APP_VERSION_NAME', info.APP_VERSION_NAME);
replaceEnvEntry('VITE_APP_VERSION_CODE', info.APP_VERSION_CODE);
replaceEnvEntry('VITE_APP_BUILD_DATE', info.APP_BUILD_DATE);

const finalEnvEntries = envEntries.reduce((p,v) => {
    p[v.name] = v.value;
    return p;
}, {});

writeFileSync(join(__dirname, envToUse), stringifyEnv(finalEnvEntries), {
    encoding: 'utf-8',
    flag: 'w'
});

// Set app.properties (android), when native sources are present.
const androidPropertiesPath = join(__dirname, 'android', 'app', 'app.properties');
if (existsSync(join(__dirname, 'android', 'app'))) writeFileSync(androidPropertiesPath, `
versionName=${info.APP_VERSION_NAME}
versionCode=${info.APP_VERSION_CODE}
`.trim(), {
    encoding: 'utf-8',
    flag: 'w'
});

// Set Info.plist (iOS), when native sources are present.
const infoPlistPath = join(__dirname, 'ios', 'App', 'App', 'Info.plist');
if (existsSync(infoPlistPath)) {
    const infoPlist = plist.parse(readFileSync(infoPlistPath, { encoding: 'utf-8' }));
    infoPlist.CFBundleShortVersionString = info.APP_VERSION_NAME;
    infoPlist.CFBundleVersion = info.APP_VERSION_CODE;

    writeFileSync(infoPlistPath, plist.build(infoPlist), { encoding: "utf8", flag: 'w' });
}
