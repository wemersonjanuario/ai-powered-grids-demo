/**
 * The one place for currency / percent / delta formatting.
 *
 *     SalesPerf.util.Format.money(1234567, true);  // "$1.2M"
 *     SalesPerf.util.Format.money(98520, true);    // "$98.5K"
 *     SalesPerf.util.Format.money(98520);          // "$98,520"
 *     SalesPerf.util.Format.percent(0.873);        // "87.3%"
 *     SalesPerf.util.Format.delta(0.125);          // "▲ +12.5%"
 *     SalesPerf.util.Format.deltaHtml(-0.04);      // '<span class="sp-delta sp-delta-down">▼ −4.0%</span>'
 *     SalesPerf.util.Format.initials('Emily Carter'); // "EC"
 */
Ext.define('SalesPerf.util.Format', {
    singleton: true,

    /**
     * @param {Number} value USD amount
     * @param {Boolean} [compact=false] `true` for $1.2M / $98.5K / $950
     * @return {String}
     */
    money: function (value, compact) {
        var abs, sign, text;

        if (value == null || isNaN(value)) {
            return '';
        }

        abs = Math.abs(value);
        sign = value < 0 ? '-' : '';

        if (!compact) {
            return sign + '$' + Ext.util.Format.number(abs, '0,000');
        }

        if (abs >= 1e9) {
            text = (abs / 1e9).toFixed(1) + 'B';
        }
        else if (abs >= 1e6) {
            text = (abs / 1e6).toFixed(1) + 'M';
        }
        else if (abs >= 1e3) {
            text = (abs / 1e3).toFixed(1) + 'K';
        }
        else {
            text = Math.round(abs).toString();
        }

        return sign + '$' + text;
    },

    /**
     * @param {Number} value ratio, 0.125 = 12.5%
     * @param {Number} [decimals=1]
     * @return {String}
     */
    percent: function (value, decimals) {
        if (value == null || isNaN(value)) {
            return '';
        }

        return (value * 100).toFixed(decimals == null ? 1 : decimals) + '%';
    },

    /**
     * Signed change with an arrow, so meaning never depends on color alone.
     * @param {Number} value ratio, -0.04 = -4%
     * @param {Number} [decimals=1]
     * @return {String} "▲ +12.5%", "▼ −4.0%" or "0.0%"
     */
    delta: function (value, decimals) {
        var text;

        if (value == null || isNaN(value)) {
            return '';
        }

        text = this.percent(Math.abs(value), decimals);

        if (this.deltaDirection(value, decimals) === 'up') {
            return '▲ +' + text;
        }

        if (this.deltaDirection(value, decimals) === 'down') {
            return '▼ \u2212' + text;
        }

        return text;
    },

    /**
     * CSS class for a delta: `sp-delta-up`, `sp-delta-down` or `sp-delta-flat`.
     * Styled with the --sp-success / --sp-danger tokens in Sass.
     */
    deltaCls: function (value, decimals) {
        return 'sp-delta-' + this.deltaDirection(value, decimals);
    },

    /**
     * Delta text wrapped in a span with its class, for renderers that return HTML.
     */
    deltaHtml: function (value, decimals) {
        return '<span class="sp-delta ' + this.deltaCls(value, decimals) + '">' +
            Ext.htmlEncode(this.delta(value, decimals)) + '</span>';
    },

    /**
     * Up to two initials for an avatar: "Ryan O'Connor" → "RO".
     * @param {String} name
     * @return {String}
     */
    initials: function (name) {
        var cache = this.initialsCache,
            parts, first, last;

        name = name || '';

        // Memoized: the grid re-renders the same ~40 rep names on every scroll.
        if (!cache.hasOwnProperty(name)) {
            parts = Ext.String.trim(name).split(/\s+/);
            first = parts[0] || '';
            last = parts.length > 1 ? parts[parts.length - 1] : '';
            cache[name] = (first.charAt(0) + last.charAt(0)).toUpperCase();
        }

        return cache[name];
    },

    initialsCache: {},

    privates: {
        // A value that rounds to 0.0% is flat, so we never show "▲ 0.0%".
        deltaDirection: function (value, decimals) {
            var factor = Math.pow(10, (decimals == null ? 1 : decimals) + 2),
                rounded = Math.round((value || 0) * factor);

            return rounded > 0 ? 'up' : (rounded < 0 ? 'down' : 'flat');
        }
    }
});
