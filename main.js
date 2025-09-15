//global variables
var view;
var map;
var url;
var geojsonLayer;
var previousExtent;

//webmap main method start to load with class, methods and properties 
const loadMap = () => {
    require([
        "esri/Map",
        "esri/views/MapView",
        "esri/layers/GeoJSONLayer",
        "esri/widgets/Search",
        "esri/geometry/Point",
        "esri/symbols/SimpleMarkerSymbol",
        "esri/Graphic",
        "esri/layers/GraphicsLayer",
        "esri/layers/support/FeatureFilter"
    ], (
        Map,
        MapView,
        GeoJSONLayer,
        Search,
        Point,
        SimpleMarkerSymbol,
        Graphic,
        GraphicsLayer,
        FeatureFilter
    ) => {
        //map class with properties 
        map = new Map({
            basemap: "hybrid"
        });

        //mapview class with properties
        view = new MapView({
            container: "viewdiv",
            map: map,
            center: [54.4573, 24.4449],
            zoom: 12
        });
        view.ui.components = [];

        // GeoJSON layer URL on local (client provided)
        //const geojsonUrl = "./data/abu_dhabi_amenities.geojson"; // Change to full URL if hosted

        //GeoJSON layer URL on local (created by customer)
        const geojsonUrl = "./data/abu dubia_parks_hospitals_librarys.geojson"

        //GeojsonLayer class with properties and methods
        geojsonLayer = new GeoJSONLayer({
            url: geojsonUrl,
            title: "Amenities",
            popupTemplate: {
                title: "{name}",
                content: "Type: {type}"
            },
            renderer: {
                type: "simple",
                symbol: {
                    type: "simple-marker",
                    style: "circle",
                    color: "blue",
                    size: 10,
                    outline: {
                        width: 1,
                        color: "#fff"
                    }
                }
            }
        });
        //map class with method
        map.add(geojsonLayer); // adds the layer to the map

        //add graphic layer
        const graphicsLayer = new GraphicsLayer();
        map.add(graphicsLayer);

        //search widget with properties
        const searchWidget = new Search({
            view: view
        });
        //view.ui.add(searchWidget, { position: "top-left", index: 2 });

        // Clear the graphics after a search operation is completed
        function clearGraphics() {
            graphicsLayer.removeAll();  // Remove all graphics from the layer
        }

        //search button to trigger based on input value
        const searchButton = document.getElementById("search-btn");
        const searchInput = document.getElementById("search-input");

        searchButton.addEventListener("click", function () {
            const searchQuery = searchInput.value;

            if (searchQuery) {
                searchWidget.search(searchQuery).then(function (results) {
                    //zoom to the first result
                    if (results.results.length > 0) {
                        const firstResult = results.results[0];
                        view.goTo({
                            target: firstResult.results[0].feature.geometry,
                            zoom: 14
                        });
                        //add marker geometry for the search result
                        const selectPoint = new Point({
                            latitude: firstResult.results[0].feature.geometry.latitude,
                            longitude: firstResult.results[0].feature.geometry.longitude
                        });
                        //add marker symbol with properties
                        const selectSymbol = new SimpleMarkerSymbol({
                            color: [225, 65, 105],
                            size: 12,
                            outline: {
                                width: 1,
                                color: "#fff"
                            }
                        });
                        //add graphic on graphics layer with properties
                        const graphic = new Graphic({
                            geometry: selectPoint,
                            symbol: selectSymbol
                        });
                        view.graphics.add(graphic);
                    }
                }).catch(function (error) {
                    console.error("Search Error:", error);
                });
                searchInput.value = "";
                //Close the popup after 3 seconds
                setTimeout(function() {
                    view.popup.close();
                    
                }, 3000);
                clearGraphics();
                
            }

            // searchInput.value = "";
            //     // Close the popup after 3 seconds
            //     setTimeout(function() {
            //         view.popup.close();
            //         clearGraphics();
            //     }, 3000);
            // Clear existing graphics before searching
            //clearGraphics();
        });

        // Execute Query on geojson layer with properties
        window.featureQuery = function() {
            const userInput = document.getElementById("query-input").value.toLowerCase();

            //state current map view center and zoom
            const currentCenter = view.center.clone();
            const currentZoom = view.zoom;

            let whereClauses = [];
            // Detect amenity type
            if (/parks?/.test(userInput)) {
            whereClauses.push(`Type = 'Park'`);
            } else if (/hospitals?/.test(userInput)) {
            whereClauses.push(`Type = 'Hospital'`);
            } else if (/library?/.test(userInput)) {
            whereClauses.push(`Type = 'Library'`);
            }
            // Optional hard-coded area (Corniche)
            if (/corniche/.test(userInput)) {
            whereClauses.push(`Name LIKE '%Corniche%'`);
            }
            const where = whereClauses.length ? whereClauses.join(" AND ") : "1=1";
            
            // Apply client-side featureEffect (simulate definitionExpression)
            geojsonLayer.featureEffect = {
                filter: new FeatureFilter({ where }),
                includedEffect: "opacity(1)",
                excludedEffect: "opacity(0%)"
            };
            console.log("Applied WHERE clause:", where);

            // Clear the text box after the query is applied
            document.getElementById("query-input").value = "";

            //map.remove(geojsonLayer);
            // Reload GeoJSON Layer to refresh the data
            //map.add(geojsonLayer);  // Re-add the GeoJSON layer to the map
            //view.center;
            // Restore the previous extent (center and zoom)
            //view.extent = previousExtent;

            // const currentCenter = view.center.clone();
            // const currentZoom = view.zoom;
            setTimeout(() => {
                view.center = currentCenter;
                view.zoom = currentZoom;
            },100);
        };
    });
}