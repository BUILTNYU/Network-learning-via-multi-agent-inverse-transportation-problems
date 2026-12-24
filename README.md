# INVERT

**INVErse Routing from Trajectories**

INVERT estimates the shadow price of capacity on each road link (the dual variable on its capacity constraint), in minutes, from the routes drivers actually chose. It implements the method in *Network learning via multi-agent inverse transportation problems* (Xu et al., 2018).

**[Open INVERT in your browser](https://builtnyu.github.io/Network-learning-via-multi-agent-inverse-transportation-problems/invert.html)**

![Side by side: actual delays that start and clear between 8 and 11 AM, and the shadow prices INVERT estimates from sampled trips, first with 240 trips and then with 480](media/invert-demo.gif)

*Synthetic data. Left: the actual delays, which INVERT does not see. Right: the sampled trips and the shadow prices estimated from them. The same morning is shown with 240 trips, then with 480.*

## Update: December 23, 2026

Added `invert.html`, a revised version of the code that runs in a web browser on OpenStreetMap roads and GPS trips. The original MATLAB script, `InvSSPNewYork.m`, is unchanged except for a chart label.

What is different from the MATLAB script:

- **Any area.** Roads come from OpenStreetMap instead of a network typed into the script.
- **GPS input.** Trips are matched to streets before the shadow prices are estimated.
- **Connectors.** Observed routes now include the zero-length connectors to their origin and destination zones.
- **Separate centroids.** Each zone has an origin centroid and a destination centroid, so routes cannot cut through a zone at no cost.
- **Changing conditions.** Synthetic delays can start and clear over time, and a replay shows how the prices respond. GPS trips with timestamps are processed in order of departure.
- **Faster solution.** Competing routes are added only as needed, and no CPLEX license is required. For each trip, the total price change equals the optimum of the original formulation.

With connectors included, and with trips 30 and 32 reversed because their listed origins and destinations do not match their routes, the total price change on the Queens data is 14.5 minutes instead of 30.1.

## How the estimates update

Trips are processed one at a time, as in the MATLAB script. Each trip starts from the shadow prices left by the previous trip and changes them by the smallest total amount that makes the observed route a shortest route. The first trip starts from zero. Prices are not averaged across trips, so trip order can affect the result.

This lets the estimates follow a changing network. Prices rise as drivers avoid a delayed link. After the delay clears, they fall when a driver uses the link again, but only until the observed route ties for shortest, so some prices return to zero and others keep a small remainder.

In the example above, with eight delayed links:

| | 240 trips | 480 trips |
|---|---|---|
| Total shadow price left after all delays clear | 1.44 min | 0.86 min |
| Hidden delays detected (price above 0.05 min) | 7 of 8 | 8 of 8 |
| Routes predicted before each trip was used | 83% | 86% |

This example improves more than most. Over 30 random cases, doubling the trips lowered the price left over by about 23% on average, and in some cases it did not lower it. The trips also need variety: when they were limited to 30 origin-destination pairs, doubling them did not reduce the price left over.

## Using INVERT

[Open INVERT](https://builtnyu.github.io/Network-learning-via-multi-agent-inverse-transportation-problems/invert.html), or download [invert.html](invert.html) and open it in a browser. It starts with a synthetic town already solved.

1. **Roads.** Draw a box on the map to load streets from OpenStreetMap, or load a saved OSM file.
2. **Trips.** Load GPS files, or create synthetic trips with known hidden delays that stay fixed or change over time. GPS files can be GPX, GeoJSON lines, or CSV with `trip_id`, `lat`, `lon` and an optional `timestamp`.
3. **Shadow prices.** Estimate the prices, replay them trip by trip on the map, and download the results as CSV or GeoJSON, or the full price history as CSV.

GPS files are processed in the browser and are not uploaded. Loading roads, map tiles and place searches needs an internet connection.

## Reading the results

- A price is the extra time, beyond free flow, that would explain the routes drivers chose. Zero means the trips give no evidence of a price, not that the road is uncongested.
- Prices tend to understate the real delay, because each trip changes them as little as possible.
- Links that the trips cannot tell apart share a price.
- Results depend on free-flow speeds. Many OpenStreetMap roads have no posted speed, so check the defaults.
- Tolls, habit, turn restrictions and signals can also appear as prices. Turn restrictions, signal delays and recorded GPS travel times are not modeled.

INVERT has been tested on synthetic trips, not yet on real GPS data.

## Test case

Press "Run the test case" in the page, or run this with Node.js:

```
node test-invert.mjs
```

The 15 checks cover map matching, connectors, recovery of 10 known hidden delays, prediction of 80 held-back trips, a control run with no delays, delays that change over time, the effect of more trips, and the Queens trips with and without connectors. Expected totals come from solving the original formulation with the HiGHS solver.

## Files

- `invert.html`: the web tool, in one file
- `test-invert.mjs`: runs the test case in Node.js
- `InvSSPNewYork.m`: the original MATLAB script for the Queens freeway example (uses CPLEX)
- `Test Set 1` to `Test Set 4`: data included with the original code
- `media`: images for this page

## About the method

Despite the ubiquity of transportation data, methods to infer the state parameters of a network either ignore sensitivity of route decisions, require route enumeration for parameterizing descriptive models of route selection, or require complex bilevel models of route assignment behavior. These limitations prevent modelers from fully exploiting ubiquitous data in monitoring transportation networks. Inverse optimization methods that capture network route choice behavior can address this gap, but they are designed to take observations of the same model to learn the parameters of that model, which is statistically inefficient (e.g. requires estimating population route and link flows). New inverse optimization models and supporting algorithms are proposed to learn the parameters of heterogeneous travelers’ route behavior to infer shared network state parameters (e.g. link capacity dual variables). The inferred values are consistent with observations of each agent’s optimization behavior. We prove that the method can obtain unique dual variables for a network shared by these agents in polynomial time. Four experiments are conducted. The first one, conducted on a 4-node network, verifies the methodology to obtain heterogeneous link cost parameters even when multinomial or mixed logit models would not be meaningfully estimated. The second is a parameter recovery test on the Nguyen-Dupuis network that shows that unique latent link capacity dual variables can be inferred using the proposed method. The third test on the same network demonstrates how a monitoring system in an online learning environment can be designed using this method. The last test demonstrates this learning on real data obtained from a freeway network in Queens, New York, using only real-time Google Maps queries.

## Reference

If you use this resource, please cite:

> Xu, S.J., Nourinejad, M., Lai, X., & Chow, J.Y.J., 2018. Network learning via multiagent inverse transportation problems. Transportation Science 52(6), 1347-1364. https://doi.org/10.1287/trsc.2017.0805

## License

Released under the NYU Non-Commercial Research License. See [LICENSE.md](LICENSE.md). For commercial licensing, contact the NYU Office of Industrial Liaison.

`invert.html` includes [Leaflet](https://leafletjs.com) 1.9.4, under its own BSD 2-Clause license, which is reproduced in the file. Road data is © [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors.
