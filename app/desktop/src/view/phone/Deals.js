/**
 * All deals on phone: infinite list grouped by stage (CLAUDE.md §7), search on top,
 * pull to refresh (regenerates the data) and swipe left for "Mark as Won".
 */
Ext.define('SalesPerf.view.phone.Deals', {
    extend: 'Ext.dataview.List',
    xtype: 'salesperf-phone-deals',

    requires: [
        'Ext.Toolbar',
        'Ext.field.Search',
        'Ext.dataview.pullrefresh.PullRefresh',
        'Ext.dataview.listswiper.ListSwiper',
        'SalesPerf.util.Format',
        'SalesPerf.view.phone.DealsController'
    ],

    controller: 'salesperf-phone-deals',

    cls: 'sp-phone-deals',
    store: 'deals',

    infinite: true,
    grouped: true,
    emptyText: 'No deals match your search.',

    listeners: {
        // Tap → action sheet with "Mark as Won" (the swipe is a shortcut, not the only way)
        childtap: 'onDealTap'
    },

    plugins: {
        pullrefresh: {
            // Replace the store contents with the regenerated data instead of merging
            mergeData: false
        },
        listswiper: {
            right: [{
                iconCls: 'x-fa fa-trophy',
                text: 'Mark as Won',
                ui: 'accent',
                commit: 'onMarkWon'
            }]
        }
    },

    itemTpl: [
        '<div class="sp-deal-item">',
            '<div class="sp-deal-item-main">',
                '<div class="sp-deal-item-rep">{rep:htmlEncode}</div>',
                '<div class="sp-deal-item-product">{product:htmlEncode}</div>',
            '</div>',
            '<div class="sp-deal-item-side">',
                '<div class="sp-deal-item-revenue">{[this.money(values.revenue)]}</div>',
                '<div class="sp-deal-item-date">{closeDate:date("M j, Y")}</div>',
            '</div>',
        '</div>',
        {
            money: function (value) {
                return Ext.htmlEncode(SalesPerf.util.Format.money(value, true));
            }
        }
    ],

    items: [{
        xtype: 'toolbar',
        docked: 'top',
        cls: 'sp-phone-search-bar',
        items: [{
            xtype: 'searchfield',
            placeholder: 'Search rep, country or product',
            ariaLabel: 'Search deals by rep, country or product',
            flex: 1,
            listeners: {
                change: {
                    fn: 'onSearchChange',
                    buffer: 300
                }
            }
        }]
    }]
});
