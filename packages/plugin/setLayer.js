import { XMLParser } from 'fast-xml-parser';
import qs from 'qs';
import sources from './sources.json';
import geobuf from 'geobuf';
import Pbf from 'pbf';
import * as turf from '@turf/turf'
// 获取底图参数
function GetCapabilities (serviceCode, service, cdcApi, yztUrl) {
  const request = 'GetCapabilities';
  const [sc, token] = serviceCode.split('@');
  const params = qs.stringify({
    serviceCode: sc,
    url: yztUrl + (token ? 'token=' + token : ''),
    SERVICE: service,
    REQUEST: request
  });
  return fetch(cdcApi + params)
    .then(res => res.text())
    .then(res => {
      const parser = new XMLParser();
      return parser.parse(res)
    })
}
// 格式化返回的参数
function wmtsFormatter (information) {
  const _layer = information?.Capabilities?.Contents?.Layer;
  const _tileMatrixSet = information?.Capabilities?.Contents?.TileMatrixSet;

  const request = 'GetTile';
  const format = _layer?.Format?.[0];
  const version = '1.0.0';
  const layer = _layer?.['ows:Identifier'];
  const style = _layer?.Style?.['ows:Identifier'];
  const tileMatrixSet = _tileMatrixSet?.['ows:Identifier'] || _tileMatrixSet?.[0]?.['ows:Identifier'];
  return { request, format, version, layer, style, tileMatrixSet };
}
// 格式化url参数
function tileFormatter ({ serviceCode, service, request, format, version, layer, style, tileMatrixSet, yztUrl }) {
  const [sc, token] = serviceCode.split('@');
  const params = qs.stringify({
    serviceCode: sc,
    url: yztUrl + (token ? 'token=' + token : ''),
    SERVICE: service,
    REQUEST: request,
    FORMAT: format,
    VERSION: version,
    LAYER: layer,
    STYLE: style,
    TILEMATRIXSET: tileMatrixSet,
    TILEMATRIX: '{z}',
    TILECOL: '{x}',
    TILEROW: '{y}'
  }, { encode: false });
  return params;
}
// 删除旧图层
function removeLayer (map, type) {
  const { layers, sources } = map.getStyle();
  const regLayer = new RegExp(`^\\$${type || '(name|base)'}_layer.*`);
  const regSource = new RegExp(`^\\$${type || '(name|base)'}_source.*`);
  const oldLayers = layers.filter(v => v.id.match(regLayer)).map(v => v.id);
  const oldSources = Object.keys(sources).filter(v => v.match(regSource));
  oldLayers.forEach(id => {
    map.removeLayer(id);
  });
  oldSources.forEach(id => {
    map.removeSource(id);
  })
}
// 渲染图层
function renderLayer (map, serviceCodes, type, layerOption) {
  const cdcApi = '/auth-gateway-server/gmap/proxyHandler?';
  const yztUrl = 'https://ztn-data.gdgov.cn:8581/GatewayMsg/http/api/proxy/invoke?';
  const serviceWMTS = 'WMTS';
  let count = 0;


  return new Promise(resolve => {
    serviceCodes.forEach((serviceCode, i) => {
      GetCapabilities(serviceCode, serviceWMTS, cdcApi, yztUrl)
        .then(xmlJson => {
          const json = wmtsFormatter(xmlJson);
          const tileParams = tileFormatter({
            ...json,
            serviceCode,
            service: serviceWMTS,
            yztUrl
          });
          const tile = cdcApi + tileParams;
          const sourceId = `$${type}_source_${i}`;
          const layerId = `$${type}_layer_${i}`;
          map.addSource(sourceId, {
            type: 'raster',
            tiles: [tile]
          });
          const opt = layerOption?.[i] || {}
          map.addLayer({
            id: layerId,
            source: sourceId,
            type: 'raster',
            ...opt
          });
          const { layers } = map.getStyle();
          const otherLayer = layers.find(v => !v.id.match(/^(\$(name|base)_layer.*|mask)/));
          const nameLayer = layers.find(v => v.id.match(/^\$name_layer.*/));
          const maskLayer = layers.find(v => v.id.match(/^mask$/));
          if (type === 'base') {
            if (maskLayer) {
              map.moveLayer(layerId, 'mask');
            } else if (nameLayer) {
              map.moveLayer(layerId, nameLayer.id);
            }
          } else if (otherLayer) {
            map.moveLayer(layerId, otherLayer.id);
          }
          count++
          if (count === serviceCodes.length) resolve();
        })
    })
  });

}
// 抠海
function ocean (map) {
  fetch(`${map.$dir}/440000.pbf`)
    .then(res => res.arrayBuffer())
    .then(res => {
      const gd = geobuf.decode(new Pbf(res));
      const mask = turf.mask(gd);
      map.addSource('mask', {
        type: 'geojson',
        data: mask
      })
      map.addLayer({
        id: 'mask',
        source: 'mask',
        type: 'fill',
        paint: {
          'fill-color': map.$bgColor
        }
      });
      const { layers } = map.getStyle();
      const otherLayer = layers.find(v => !v.id.match(/^(\$(name|base)_layer.*|mask)/));
      const nameLayer = layers.find(v => v.id.match(/^\$name_layer.*/));
      if (nameLayer) {
        map.moveLayer('mask', nameLayer.id);
      } else if (otherLayer) {
        map.moveLayer('mask', otherLayer.id);
      }
    })
}
// 主功能
export function setLayer (map) {
  // 粤政图基础配置

  // 用户自定义配置
  // YZT1642773759989, YZT1642773520596
  const userOption = [{ id: 'name', loaded: false }, { id: 'base', loaded: false }];
  let yztGdgovCn = window.localStorage.getItem('yzt.gdgov.cn');
  yztGdgovCn = yztGdgovCn ? JSON.parse(yztGdgovCn) : {}

  return new Promise(resolve => {
    ocean(map);
    userOption.forEach(option => {
      let serviceCode = yztGdgovCn[`${option.id}Id`] || sources[`${option.id}Default`];
      if (serviceCode === 'none') serviceCode = '';
      const done = () => {
        option.loaded = true;
        const allLoad = userOption.every(o => o.loaded);
        if (allLoad) resolve();
      }
      if (serviceCode) {
        if (serviceCode === 'YZT1597746952973') {
          const type = 'base';
          removeLayer(map, type)
          // 7-9
          // 9-13
          // 12-14
          // 14-19
          renderLayer(
            map,
            [
              'YZT1597746952973',
              'YZT1597746924288',
              'YZT1597746943111',
              'YZT1597746919392'
            ],
            type,
            [
              { minzoom: 7, maxzoom: 9 },
              { minzoom: 9, maxzoom: 12 },
              { minzoom: 12, maxzoom: 14 },
              { minzoom: 14, maxzoom: 19 },
            ]
          ).then(done);
        } else {
          removeLayer(map, option.id);
          renderLayer(map, [serviceCode], option.id).then(done);
        }

      } else {
        removeLayer(map, option.id);
        done();
      }
    })
  });


}
