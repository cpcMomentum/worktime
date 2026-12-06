import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import viteConfig from '../../vite.config.js'

const root = resolve(__dirname, '../..')

describe('vite.config: appName und appVersion für @nextcloud/vue', () => {
    const config = viteConfig({ mode: 'production' })

    it('nimmt die Version aus appinfo/info.xml, nicht aus package.json', () => {
        const infoVersion = readFileSync(resolve(root, 'appinfo/info.xml'), 'utf8').match(/<version>([^<]+)<\/version>/)[1]
        expect(config.define.appVersion).toBe(JSON.stringify(infoVersion))
    })

    it('nimmt als Namen die App-ID', () => {
        const appId = readFileSync(resolve(root, 'appinfo/info.xml'), 'utf8').match(/<id>([^<]+)<\/id>/)[1]
        expect(config.define.appName).toBe(JSON.stringify(appId))
    })
})
