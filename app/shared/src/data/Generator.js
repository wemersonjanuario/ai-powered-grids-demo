/**
 * Deterministic fake data for the demo. The PRNG is re-seeded on every call to
 * generate(), so the same count always produces the same deals.
 *
 *     SalesPerf.data.Generator.generate(50000); // plain objects for Deal records
 */
Ext.define('SalesPerf.data.Generator', {
    singleton: true,

    seed: 20261216,

    regions: {
        NA:    ['United States', 'Canada'],
        LATAM: ['Brazil', 'Mexico', 'Argentina', 'Chile', 'Colombia'],
        EMEA:  ['United Kingdom', 'Germany', 'France', 'Spain', 'Netherlands', 'United Arab Emirates'],
        APAC:  ['Japan', 'Australia', 'India', 'Singapore', 'South Korea']
    },

    // 10 reps per region, in the same order as `regions`.
    reps: [
        // NA
        'Emily Carter', 'Michael Brooks', 'Jessica Nguyen', 'David Thompson', 'Sarah Mitchell',
        'Ryan O\'Connor', 'Olivia Bennett', 'Jason Whitaker', 'Megan Foster', 'Daniel Reyes',
        // LATAM
        'Lucas Almeida', 'Camila Rodríguez', 'Mateo Fernández', 'Isabela Costa', 'Santiago López',
        'Valentina Gómez', 'Rafael Souza', 'Sofía Martínez', 'Diego Herrera', 'Mariana Oliveira',
        // EMEA
        'Oliver Hughes', 'Charlotte Evans', 'Lukas Becker', 'Hannah Schmidt', 'Julien Moreau',
        'Claire Dubois', 'Javier Navarro', 'Sanne de Vries', 'Omar Haddad', 'Amelia Clarke',
        // APAC
        'Haruto Sato', 'Yuki Tanaka', 'Priya Sharma', 'Arjun Mehta', 'Chloe Wilson',
        'Liam Murphy', 'Wei Ling Tan', 'Min-jun Kim', 'Ji-woo Park', 'Ananya Iyer'
    ],

    products: ['Analytics Pro', 'Data Grid', 'Chart Suite', 'Scheduler Pro', 'Dashboard UI'],

    // Weighted toward Proposal / Negotiation. `p` = base win probability.
    stages: [
        { name: 'Prospect',    weight: 10, p: 0.10 },
        { name: 'Qualified',   weight: 15, p: 0.25 },
        { name: 'Proposal',    weight: 27, p: 0.50 },
        { name: 'Negotiation', weight: 24, p: 0.75 },
        { name: 'Won',         weight: 14, p: 1    },
        { name: 'Lost',        weight: 10, p: 0    }
    ],

    /**
     * @param {Number} count number of deals to create
     * @return {Object[]} raw data for SalesPerf.model.Deal
     */
    generate: function (count) {
        var me = this,
            rand = me.createRandom(me.seed),
            regionNames = Ext.Object.getKeys(me.regions),
            repsPerRegion = me.reps.length / regionNames.length,
            year = new Date().getFullYear(),
            daysInYear = Ext.Date.isLeapYear(new Date(year, 0, 1)) ? 366 : 365,
            totalWeight = 0,
            deals = new Array(count),
            i, repIndex, region, countries, stage, revenue, growth, probability;

        me.stages.forEach(function (s) {
            totalWeight += s.weight;
        });

        for (i = 0; i < count; i++) {
            repIndex = Math.floor(rand() * me.reps.length);
            region = regionNames[Math.floor(repIndex / repsPerRegion)];
            countries = me.regions[region];
            stage = me.pickStage(rand() * totalWeight);

            // Skewed toward smaller deals: 5k .. 250k
            revenue = Math.round((5000 + 245000 * Math.pow(rand(), 2)) / 10) * 10;
            // -25% .. +45%
            growth = Math.round((-0.25 + 0.70 * rand()) * 1000) / 1000;

            probability = stage.p;

            if (probability > 0 && probability < 1) {
                probability = Ext.Number.constrain(probability + (rand() - 0.5) * 0.1, 0.05, 0.95);
                probability = Math.round(probability * 100) / 100;
            }

            deals[i] = {
                id: i + 1,
                rep: me.reps[repIndex],
                region: region,
                country: countries[Math.floor(rand() * countries.length)],
                product: me.products[Math.floor(rand() * me.products.length)],
                stage: stage.name,
                closeDate: new Date(year, 0, 1 + Math.floor(rand() * daysInYear)),
                revenue: revenue,
                // revenue ± 30%
                target: Math.round(revenue * (0.7 + 0.6 * rand()) / 100) * 100,
                growth: growth,
                trend: me.createTrend(rand, revenue, growth),
                probability: probability
            };
        }

        return deals;
    },

    privates: {
        /**
         * mulberry32: tiny, fast, seedable PRNG returning floats in [0, 1).
         */
        createRandom: function (seed) {
            var a = seed >>> 0;

            return function () {
                var t;

                a = (a + 0x6D2B79F5) >>> 0;
                t = a;
                t = Math.imul(t ^ (t >>> 15), t | 1);
                t ^= t + Math.imul(t ^ (t >>> 7), t | 61);

                return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
            };
        },

        pickStage: function (roll) {
            var stages = this.stages,
                i;

            for (i = 0; i < stages.length; i++) {
                roll -= stages[i].weight;

                if (roll < 0) {
                    return stages[i];
                }
            }

            return stages[stages.length - 1];
        },

        /**
         * 12 monthly points that move from last year's level (revenue / (1 + growth))
         * to the current revenue, with ±8% noise. The last point lands within ±3% of revenue.
         */
        createTrend: function (rand, revenue, growth) {
            var start = revenue / (1 + growth),
                points = new Array(12),
                i, base;

            for (i = 0; i < 11; i++) {
                base = start + (revenue - start) * (i / 11);
                points[i] = Math.round(base * (0.92 + 0.16 * rand()));
            }

            points[11] = Math.round(revenue * (0.97 + 0.06 * rand()));

            return points;
        }
    }
});
