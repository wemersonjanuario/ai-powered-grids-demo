/**
 * KPI state for SalesPerf.view.desktop.KpiHeader. `kpi` holds raw aggregates of the
 * visible (filtered) deals; formulas turn them into display text via SalesPerf.util.Format.
 */
Ext.define('SalesPerf.view.desktop.KpiHeaderModel', {
    extend: 'Ext.app.ViewModel',
    alias: 'viewmodel.salesperf-kpi-header',

    requires: ['SalesPerf.util.Format'],

    data: {
        kpi: {
            count: 0,
            revenue: 0,
            attainment: 0,
            won: 0,
            growth: 0
        }
    },

    formulas: {
        revenueText: function (get) {
            return SalesPerf.util.Format.money(get('kpi.revenue'), true);
        },

        attainmentText: function (get) {
            return SalesPerf.util.Format.percent(get('kpi.attainment'), 0);
        },

        // Mango accent only when the average is at or above quota
        attainmentCls: function (get) {
            return get('kpi.attainment') >= 1 ? 'sp-kpi-value-accent' : '';
        },

        wonText: function (get) {
            return Ext.util.Format.number(get('kpi.won'), '0,000') + ' of ' +
                Ext.util.Format.number(get('kpi.count'), '0,000');
        },

        growthHtml: function (get) {
            return SalesPerf.util.Format.deltaHtml(get('kpi.growth'));
        }
    }
});
