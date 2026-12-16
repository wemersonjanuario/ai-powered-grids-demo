/**
 * Leaderboard card for one rep: rank badge (amber accent for top 3), avatar initials, name, region,
 * revenue, attainment bar, growth ▲/▼ and a small sparkline. Filled from the record in
 * updateRecord (componentdataview recycles cards while scrolling).
 */
Ext.define('SalesPerf.view.phone.RepCard', {
    extend: 'Ext.dataview.DataItem',
    xtype: 'salesperf-rep-card',

    requires: [
        'Ext.Progress',
        'Ext.sparkline.Line',
        'SalesPerf.util.Format',
        'SalesPerf.util.Theme'
    ],

    cls: 'sp-rep-card',

    layout: {
        type: 'hbox',
        align: 'center'
    },

    items: [{
        xtype: 'component',
        itemId: 'rank',
        cls: 'sp-rank-badge'
    }, {
        xtype: 'component',
        itemId: 'avatar',
        cls: 'sp-rep-card-avatar'
    }, {
        xtype: 'container',
        cls: 'sp-rep-card-body',
        flex: 1,
        items: [{
            xtype: 'component',
            itemId: 'name',
            cls: 'sp-rep-card-name'
        }, {
            xtype: 'component',
            itemId: 'meta',
            cls: 'sp-rep-card-meta'
        }, {
            xtype: 'progress',
            itemId: 'attainment',
            cls: 'sp-rep-card-progress',
            animate: false
        }]
    }, {
        xtype: 'container',
        cls: 'sp-rep-card-side',
        items: [{
            xtype: 'component',
            itemId: 'revenue',
            cls: 'sp-rep-card-revenue'
        }, {
            xtype: 'component',
            itemId: 'growth',
            cls: 'sp-rep-card-growth'
        }, {
            xtype: 'sparklineline',
            itemId: 'trend',
            width: 72,
            height: 24,
            lineWidth: 1.5,
            spotRadius: 2,
            minSpotColor: false,
            maxSpotColor: false,
            bufferRedraw: true
        }]
    }],

    initialize: function () {
        this.callParent();
        this.syncTokenColors();
        Ext.on(SalesPerf.util.Theme.themeChangeEvent, this.syncTokenColors, this);
    },

    doDestroy: function () {
        Ext.un(SalesPerf.util.Theme.themeChangeEvent, this.syncTokenColors, this);
        this.callParent();
    },

    updateRecord: function (record, oldRecord) {
        var Format = SalesPerf.util.Format,
            refs, d, attainment;

        this.callParent([record, oldRecord]);

        // updateRecord can run while the card is still being configured
        refs = record && this.getRefs();

        if (!refs) {
            return;
        }

        d = record.data;
        attainment = d.attainment || 0;

        refs.rank.setHtml('#' + d.rank);
        refs.rank.toggleCls('sp-rank-top', d.rank <= 3);
        refs.avatar.setHtml(Ext.htmlEncode(Format.initials(d.rep)));
        refs.name.setHtml(Ext.htmlEncode(d.rep));
        refs.meta.setHtml(Ext.htmlEncode(d.region + ' · ' +
            Ext.util.Format.number(d.deals, '0,000') + ' deals'));
        refs.revenue.setHtml(Ext.htmlEncode(Format.money(d.revenue, true)));
        refs.growth.setHtml(Format.deltaHtml(d.growth));

        refs.attainment.setValue(Math.min(attainment, 1));
        refs.attainment.setText(Format.percent(attainment, 0));
        refs.attainment.toggleCls('sp-rep-card-progress-over', attainment >= 1);

        refs.trend.setValues(d.trend);
    },

    privates: {
        /**
         * Child components, looked up once per card (cards are recycled while scrolling).
         * @return {Object} null until the items exist
         */
        getRefs: function () {
            var me = this,
                refs = me.spRefs;

            if (!refs && me.down('#rank')) {
                refs = me.spRefs = {};

                ['rank', 'avatar', 'name', 'meta', 'revenue', 'growth', 'attainment', 'trend']
                    .forEach(function (id) {
                        refs[id] = me.down('#' + id);
                    });
            }

            return refs || null;
        },

        // Sparklines draw on canvas: read colors from the --sp-* tokens.
        syncTokenColors: function () {
            var theme = SalesPerf.util.Theme,
                trend = this.getRefs().trend,
                brand = theme.token('--sp-brand');

            trend.setLineColor(brand);
            trend.setSpotColor(brand);
            trend.setFillColor(theme.token('--sp-brand-subtle'));
            trend.setHighlightLineColor(theme.token('--sp-text-2'));
            trend.setHighlightSpotColor(theme.token('--sp-accent'));
        }
    }
});
