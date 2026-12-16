/**
 * Renderer and actions for SalesPerf.view.desktop.PivotDialog.
 */
Ext.define('SalesPerf.view.desktop.PivotDialogController', {
    extend: 'Ext.app.ViewController',
    alias: 'controller.salesperf-pivot-dialog',

    requires: [
        'SalesPerf.util.Format'
    ],

    /**
     * Aggregated revenue cell. Empty intersections stay blank.
     * @param {Number} value
     * @return {String}
     */
    renderMoney: function (value) {
        return SalesPerf.util.Format.money(value, true);
    },

    onClose: function () {
        this.getView().close();
    }
});
