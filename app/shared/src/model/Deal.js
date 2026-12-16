/**
 * One sales deal. Field list is the single source of truth from CLAUDE.md §4.
 */
Ext.define('SalesPerf.model.Deal', {
    extend: 'Ext.data.Model',

    fields: [
        { name: 'id',          type: 'int' },
        { name: 'rep',         type: 'string' },
        { name: 'region',      type: 'string' },   // NA, LATAM, EMEA, APAC
        { name: 'country',     type: 'string' },
        { name: 'product',     type: 'string' },
        { name: 'stage',       type: 'string' },
        { name: 'closeDate',   type: 'date' },
        { name: 'revenue',     type: 'number' },   // USD
        { name: 'target',      type: 'number' },   // USD
        { name: 'growth',      type: 'number' },   // YoY, 0.125 = +12.5%
        { name: 'trend',       type: 'auto' },     // 12 monthly revenue points
        { name: 'probability', type: 'number' },   // 0..1

        {
            // revenue / target (0..n). Dependencies are parsed from the function body.
            name: 'attainment',
            type: 'number',
            persist: false,
            calculate: function (data) {
                return data.target ? data.revenue / data.target : 0;
            }
        }
    ]
});
