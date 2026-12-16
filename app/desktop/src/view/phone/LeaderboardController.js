/**
 * Builds the top-20 leaderboard from the 'deals' store (all deals, ignoring list filters)
 * and shows a bottom sheet with a rep's details on tap.
 */
Ext.define('SalesPerf.view.phone.LeaderboardController', {
    extend: 'Ext.app.ViewController',
    alias: 'controller.salesperf-phone-leaderboard',

    requires: [
        'Ext.data.Store',
        'Ext.util.DelayedTask',
        'Ext.Sheet',
        'SalesPerf.util.Format'
    ],

    topCount: 20,

    init: function (view) {
        var deals = Ext.data.StoreManager.lookup('deals');

        this.deals = deals;
        this.board = Ext.create('Ext.data.Store', {
            fields: [
                { name: 'rep', type: 'string' },
                { name: 'region', type: 'string' },
                { name: 'rank', type: 'int' },
                { name: 'deals', type: 'int' },
                { name: 'won', type: 'int' },
                { name: 'revenue', type: 'number' },
                { name: 'target', type: 'number' },
                { name: 'attainment', type: 'number' },
                { name: 'growth', type: 'number' },
                { name: 'trend', type: 'auto' }
            ]
        });

        view.setStore(this.board);

        // Global store outlives this view: keep a handle to remove the listeners.
        this.dealListeners = deals.on({
            datachanged: {
                fn: 'refreshBoard',
                buffer: 100
            },
            update: 'onDealUpdate',
            scope: this,
            destroyable: true
        });

        this.refreshBoard();
    },

    destroy: function () {
        if (this.refreshTask) {
            this.refreshTask.cancel();
        }

        Ext.destroy(this.dealListeners, this.board, this.sheet);
        this.callParent();
    },

    onRepTap: function (dataview, location) {
        var record = location.record;

        if (record) {
            this.showRepSheet(record);
        }
    },

    privates: {
        /**
         * A stage change (e.g. "Mark as Won") only affects that rep's won count: recount it
         * instead of rebuilding the board. Any other edit can change the ranking → full refresh.
         */
        onDealUpdate: function (store, record, operation, modifiedFieldNames) {
            var fields = modifiedFieldNames || [],
                rep, items, won, i;

            if (operation !== Ext.data.Model.EDIT) {
                return;
            }

            if (Ext.Array.difference(fields, ['stage', 'probability']).length) {
                this.refreshBoardBuffered();

                return;
            }

            rep = this.board.findRecord('rep', record.get('rep'), 0, false, true, true);

            if (!rep) {
                return;
            }

            items = this.allDeals();
            won = 0;

            for (i = 0; i < items.length; i++) {
                if (items[i].data.rep === rep.data.rep && items[i].data.stage === 'Won') {
                    won++;
                }
            }

            rep.set('won', won);
        },

        refreshBoardBuffered: function () {
            var me = this;

            me.refreshTask = me.refreshTask || new Ext.util.DelayedTask(me.refreshBoard, me);
            me.refreshTask.delay(100);
        },

        /**
         * All deals, ignoring any filter a view put on the store.
         * @return {Ext.data.Model[]}
         */
        allDeals: function () {
            var data = this.deals.getData(),
                source = data.getSource && data.getSource();

            return (source || data).items;
        },

        /**
         * One pass over all deals (unfiltered), grouped by rep.
         */
        refreshBoard: function () {
            var items = this.allDeals(),
                byRep = {},
                list = [],
                i, m, d, rep;

            for (i = 0; i < items.length; i++) {
                d = items[i].data;
                rep = byRep[d.rep];

                if (!rep) {
                    rep = byRep[d.rep] = {
                        rep: d.rep,
                        region: d.region,
                        deals: 0,
                        won: 0,
                        revenue: 0,
                        target: 0,
                        growthSum: 0,
                        trend: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]
                    };
                    list.push(rep);
                }

                rep.deals++;
                rep.revenue += d.revenue;
                rep.target += d.target;
                rep.growthSum += d.growth;

                if (d.stage === 'Won') {
                    rep.won++;
                }

                for (m = 0; m < 12; m++) {
                    rep.trend[m] += d.trend[m];
                }
            }

            list.sort(function (a, b) {
                return b.revenue - a.revenue;
            });

            list = list.slice(0, this.topCount);

            for (i = 0; i < list.length; i++) {
                rep = list[i];
                rep.rank = i + 1;
                rep.attainment = rep.target ? rep.revenue / rep.target : 0;
                rep.growth = rep.deals ? rep.growthSum / rep.deals : 0;
                delete rep.growthSum;
            }

            this.board.loadData(list);
        },

        showRepSheet: function (record) {
            var Format = SalesPerf.util.Format,
                d = record.data,
                sheet = this.sheet;

            if (!sheet) {
                sheet = this.sheet = Ext.create('Ext.Sheet', {
                    cls: 'sp-rep-sheet',
                    side: 'bottom',
                    cover: true,
                    modal: true,
                    hideOnMaskTap: true,
                    scrollable: 'y',
                    maxHeight: '80%'
                });
            }

            sheet.setHtml(
                '<div class="sp-sheet-handle"></div>' +
                '<div class="sp-sheet-title">' +
                    '<span class="sp-rank-badge' + (d.rank <= 3 ? ' sp-rank-top' : '') + '">#' + d.rank + '</span>' +
                    '<span class="sp-sheet-name">' + Ext.htmlEncode(d.rep) + '</span>' +
                '</div>' +
                '<div class="sp-sheet-sub">' + Ext.htmlEncode(d.region) + ' · ' +
                    Ext.util.Format.number(d.deals, '0,000') + ' deals</div>' +
                '<div class="sp-sheet-grid">' +
                    this.statHtml('Revenue', Format.money(d.revenue)) +
                    this.statHtml('Target', Format.money(d.target)) +
                    this.statHtml('Attainment', Format.percent(d.attainment, 0),
                        d.attainment >= 1 ? 'sp-stat-accent' : '') +
                    this.statHtml('Deals won', Ext.util.Format.number(d.won, '0,000') + ' of ' +
                        Ext.util.Format.number(d.deals, '0,000')) +
                    '<div class="sp-stat"><span class="sp-stat-label">Avg growth</span>' +
                        '<span class="sp-stat-value">' + Format.deltaHtml(d.growth) + '</span></div>' +
                '</div>');

            sheet.show();
        },

        statHtml: function (label, value, cls) {
            return '<div class="sp-stat"><span class="sp-stat-label">' + Ext.htmlEncode(label) + '</span>' +
                '<span class="sp-stat-value ' + (cls || '') + '">' + Ext.htmlEncode(value) + '</span></div>';
        }
    }
});
