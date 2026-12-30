import { describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'

vi.mock('@nextcloud/vue/components/NcButton', () => ({ default: { render: () => null } }))
vi.mock('../../src/components/InfoIcon.vue', () => ({ default: { render: () => null } }))

const { default: OvertimeSummary } = await import('../../src/components/OvertimeSummary.vue')

const t = (app, s, vars) => (vars ? s.replace(/\{(\w+)\}/g, (_, k) => vars[k]) : s)
const base = { targetMinutes: 9600, monthlyTargetMinutes: 9600, workingDays: 20, overtimeBeforeRulesMinutes: 480, includedOvertimeMinutes: 0 }

async function details(statistics) {
    const wrapper = mount(OvertimeSummary, {
        props: { year: 2026, month: 6, statistics: { ...base, ...statistics } },
        global: { config: { globalProperties: { t } } },
    })
    wrapper.vm.showDetails = true
    await wrapper.vm.$nextTick()
    return wrapper.text()
}

describe('time surcharges in the month view', () => {
    it('shows the credited surcharges and the category table', async () => {
        const text = await details({
            surchargeMinutes: 240,
            surchargeCreditedMinutes: 240,
            overtimeMinutes: 720,
            surcharges: [{ category: 'saturday', workedMinutes: 480, surchargeMinutes: 240, percent: 50 }],
        })

        expect(text).toContain('Zeitzuschläge gutgeschrieben')
        expect(text).toContain('+4:00')
        expect(text).toContain('Samstag')
        expect(text).toContain('50 %')
        expect(text).not.toContain('nur für die Lohnabrechnung')
    })

    it('distinguishes payroll-only surcharges from those before the time balance start', async () => {
        const statistics = {
            surchargeMinutes: 90,
surchargeCreditedMinutes: 0,
overtimeMinutes: 0,
timeBalanceStartDate: '2026-06-15',
startsWithinPeriod: true,
            surcharges: [{ category: 'night', workedMinutes: 360, surchargeMinutes: 90, percent: 25 }],
        }
        const payrollOnly = await details({ ...statistics, surchargeMinutesBeforeTimeBalance: 0 })
        expect(payrollOnly).toContain('nur für die Lohnabrechnung')
        expect(payrollOnly).not.toContain('Zuschläge davor')
        expect(await details({ ...statistics, surchargeMinutesBeforeTimeBalance: 90 })).toContain('Zuschläge davor werden nicht gutgeschrieben')
    })

    it('marks surcharges that are only shown for payroll', async () => {
        const text = await details({
            surchargeMinutes: 90,
            surchargeCreditedMinutes: 0,
            overtimeMinutes: 480,
            surcharges: [{ category: 'night', workedMinutes: 360, surchargeMinutes: 90, percent: null }],
        })

        expect(text).toContain('Nacht')
        expect(text).toContain('wechselnd')
        expect(text).toContain('Zuschläge nicht gutgeschrieben, nur für die Lohnabrechnung.')
        expect(text).not.toContain('Zeitzuschläge gutgeschrieben')
    })

    it('shows nothing without surcharges', async () => {
        const text = await details({ surchargeMinutes: 0, surchargeCreditedMinutes: 0, overtimeMinutes: 480, surcharges: [] })

        expect(text).not.toContain('Zeitzuschl')
    })
})
