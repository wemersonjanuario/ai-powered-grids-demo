/**
 * Top 20 reps by revenue as rich cards (bounded list → componentdataview, CLAUDE.md §7).
 * The controller aggregates the 'deals' store into a small leaderboard store.
 */
Ext.define('SalesPerf.view.phone.Leaderboard', {
    extend: 'Ext.dataview.Component',
    xtype: 'salesperf-phone-leaderboard',

    requires: [
        'SalesPerf.view.phone.LeaderboardController',
        'SalesPerf.view.phone.RepCard'
    ],

    controller: 'salesperf-phone-leaderboard',

    cls: 'sp-leaderboard',
    scrollable: 'y',
    emptyText: 'No reps to rank yet.',

    // cls set here: the dataview builds items from itemConfig, not the class's own cls
    itemConfig: {
        xtype: 'salesperf-rep-card',
        cls: 'sp-rep-card'
    },

    listeners: {
        childtap: 'onRepTap'
    }
});
