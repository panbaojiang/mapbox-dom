import qs from 'qs';
import { debounce } from 'lodash-es';
import * as turf from '@turf/turf';
import { XMLParser } from 'fast-xml-parser';
import _ from 'lodash';

export default class Boundary {
  /**
   * 镇级 YZT1597746937098
   * 村级 YZT1597746922784
   * 网格 YZT1651059156575
   **/
  _active = true;

  map = null;
  origin = 'https://ztn-data.gdgov.cn:8581/GatewayMsg/http/api/proxy/invoke?';
  url = '/auth-gateway-server/gmap/proxyHandler?';

  constructor(map) {
    this.map = map;
    this.init();
  }
  get active() { return this._active }
  set active(val) {
    this._active = val;
    if (val) {
      this.changeHandler();
      this.map.setLayoutProperty('administrative-boundary-top-line', 'visibility', 'visible');
      this.map.setLayoutProperty('administrative-boundary-line', 'visibility', 'visible');
      this.map.setLayoutProperty('administrative-boundary-name', 'visibility', 'visible');
      this.map.setLayoutProperty('administrative-boundary-background', 'visibility', 'visible');
    } else {
      this.map.getSource('administrative-boundary-top-line').setData(turf.featureCollection([]));
      this.map.getSource('administrative-boundary-line').setData(turf.featureCollection([]));
      this.map.getSource('administrative-boundary-name').setData(turf.featureCollection([]));
      this.map.setLayoutProperty('administrative-boundary-top-line', 'visibility', 'none');
      this.map.setLayoutProperty('administrative-boundary-line', 'visibility', 'none');
      this.map.setLayoutProperty('administrative-boundary-name', 'visibility', 'none');
      this.map.setLayoutProperty('administrative-boundary-background', 'visibility', 'none');

    }

  }

  // 初始化
  init() {
    this.map.on('load', () => {
      const visible = this.active ? 'visible' : 'none';
      this.map.addSource('administrative-boundary-background', {
        type: 'geojson',
        data: turf.polygon([[[-180, 90], [180, 90], [180, -90], [-180, -90], [-180, 90]]])
      });
      this.map.addSource('administrative-boundary-top-line', {
        type: 'geojson',
        data: turf.featureCollection([])
      });
      this.map.addSource('administrative-boundary-line', {
        type: 'geojson',
        data: turf.featureCollection([])
      });
      this.map.addSource('administrative-boundary-name', {
        type: 'geojson',
        data: turf.featureCollection([])
      });
      this.map.addLayer({
        id: 'administrative-boundary-background',
        source: 'administrative-boundary-background',
        type: 'fill',
        paint: {
          'fill-color': 'white'
        },
        layout: {
          'visibility': visible
        }
      })
      this.map.addLayer({
        id: 'administrative-boundary-top-line',
        source: 'administrative-boundary-top-line',
        type: 'line',
        paint: {
          'line-color': '#009fe8',
          'line-width': 3
        },
        layout: {
          'visibility': visible
        }
      });
      this.map.addLayer({
        id: 'administrative-boundary-line',
        source: 'administrative-boundary-line',
        type: 'line',
        paint: {
          'line-color': '#009fe8',
          'line-width': 1
        },
        layout: {
          'visibility': visible
        }
      });
      this.map.addLayer({
        id: 'administrative-boundary-name',
        source: 'administrative-boundary-name',
        type: 'symbol',
        layout: {
          'text-field': ['get', 'name'],
          'text-size': 14,
          'visibility': visible
        }
      });
      const deb = debounce(() => this.active && this.changeHandler(), 300);
      this.map.on('zoom', deb);
      this.map.on('move', deb);
      this.changeHandler();
    })
  }
  requestBody(featureType) {
    const bounds = this.map.getBounds().toArray().join(' ');
    return `<wfs:GetFeature xmlns:wfs='http://www.opengis.net/wfs' service='WFS' outputFormat='GeoJson' maxFeatures='99999' xmlns:xsi='http://www.w3.org/2001/XMLSchema-instance' xsi:schemaLocation='http://www.opengis.net/wfs http://schemas.opengis.net/wfs/1.0.0/WFS-transaction.xsd'>
      <wfs:Query typeName='${featureType}' userecent='true'>
        <ogc:Filter xmlns:ogc='http://www.opengis.net/ogc'>
          <ogc:BBOX>
            <ogc:PropertyName>GEOMETRY</ogc:PropertyName>
            <gml:Box xmlns:gml='http://www.opengis.net/gml' srsName='EPSG:4326'>
              <gml:coordinates decimal='.' cs=',' ts=' '>
                ${bounds}
              </gml:coordinates>
            </gml:Box>
          </ogc:BBOX>
        </ogc:Filter>
      </wfs:Query>
    </wfs:GetFeature>`;
  }
  // 地图事件
  changeHandler() {
    const zoom = this.map.getZoom();
    const setData = (topData, data) => {
      topData.then(res => this.map.getSource('administrative-boundary-top-line').setData(res));
      data.then(res => {
        this.map.getSource('administrative-boundary-line').setData(res);
        const features = res.features.map(v => {
          const geometry = turf.getGeom(v);
          let feature = geometry.type === 'MultiPolygon'
            ? _.maxBy(turf.flatten(geometry).features, f => turf.area(f))
            : v;
          return turf.centerOfMass(feature, {
            properties: {
              name: v.properties.name || v.properties.XZQMC || v.properties.ZLDWMC || v.properties.WGMC
            }
          })
        });
        console.log(features);
        this.map.getSource('administrative-boundary-name').setData(turf.featureCollection(features));
      });
    }
    switch(true) {
      case zoom >= 7 && zoom < 9:
        setData(
          Promise.resolve(turf.featureCollection([])),
          import('../geojson/440000_city.json')
        );
        break;
      case zoom >= 9 && zoom < 12:
        setData(
          import('../geojson/440000_city.json'),
          import('../geojson/440000_county.json')
        );
        break;
      case zoom >= 12 && zoom < 14:
        setData(
          import('../geojson/440000_county.json'),
          this.queryBoundary('YZT1597746937098')
        );
        break;
      case zoom >= 14 && zoom < 16:
        setData(
          this.queryBoundary('YZT1597746937098'),
          this.queryBoundary('YZT1597746922784')
        );
        break;
      case zoom >= 16:
        setData(
          this.queryBoundary('YZT1597746922784'),
          this.queryBoundary('YZT1651059156575')
        );
        break;
    }
  }
  getCapabilities(serviceCode) {
    return fetch(
      this.url + qs.stringify({ serviceCode, url: this.origin, request: 'GetCapabilities' })
    ).then(res => res.text()).then(res => {
      const parser = new XMLParser();
      const xml = parser.parse(res);
      const featureType = xml?.WFS_Capabilities?.FeatureTypeList?.FeatureType?.Name;
      return { featureType }
    })
  }
  queryBoundary(serviceCode) {
    return this.getCapabilities(serviceCode).then(({ featureType }) => {
      return fetch(
        this.url + qs.stringify({ serviceCode, url: this.origin }),
        {
          method: 'POST',
          body: this.requestBody(featureType)
        }
      ).then(res => res.json());
    });
  }
}