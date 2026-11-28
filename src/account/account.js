// Account menu and settings
// Recovered from CommsLab v34 (main script lines 58839-59992).
import * as React from 'react';
import { SY, syApply, syBackup, syErr, syFlush, syLive, syMeta, syMetaSave, syRead, syReadMan, syReadStore, syReload, syT } from '../sync/offline-sync.js';
import { Check } from '../labs/lab-ui.js';
import { F_INPUT } from '../reference/formula-data.js';
import { Icon } from '../ui/primitives.js';
import { useCallback, useEffect, useRef, useState } from '../core/react-hooks.js';
import { _asyncToGenerator, _createForOfIteratorHelper, _objectSpread, _regeneratorRuntime, _slicedToArray, _typeof } from '../core/helpers.js';

export var ACC = {
  KEY: 'comms-account-v1',
  SKEY: 'comms-settings-v1',
  NAMEMAX: 30
};
ACC.COLORS = [['teal', '#2dd4bf', 'Teal'], ['sky', '#38bdf8', 'Sky blue'], ['violet', '#a78bfa', 'Violet'], ['rose', '#fb7185', 'Rose'], ['amber', '#fbbf24', 'Amber'], ['green', '#4ade80', 'Green']];
ACC.colorOk = function (c) {
  return ACC.COLORS.some(function (x) {
    return x[0] === c;
  });
};
ACC.hex = function (c) {
  return (ACC.COLORS.find(function (x) {
    return x[0] === c;
  }) || ACC.COLORS[0])[1];
};
ACC.colorName = function (c) {
  return (ACC.COLORS.find(function (x) {
    return x[0] === c;
  }) || ACC.COLORS[0])[2];
};
ACC.cleanName = function (s) {
  if (typeof s !== 'string') return '';
  var t = s.replace(/[\u0000-\u001f\u007f<>]/g, ' ').replace(/\s+/g, ' ').trim();
  var a = Array.from(t);
  if (a.length > ACC.NAMEMAX) t = a.slice(0, ACC.NAMEMAX).join('').trim();
  return t;
};
ACC.cleanProfile = function (j) {
  var o = j && _typeof(j) === 'object' && !Array.isArray(j) ? j : {};
  return {
    v: 1,
    name: ACC.cleanName(o.name),
    color: ACC.colorOk(o.color) ? o.color : 'teal',
    out: o.out === true
  };
};
ACC.cleanSettings = function (j, reduced) {
  var o = j && _typeof(j) === 'object' && !Array.isArray(j) ? j : {};
  return {
    v: 1,
    chips: typeof o.chips === 'boolean' ? o.chips : true,
    smooth: typeof o.smooth === 'boolean' ? o.smooth : !reduced
  };
};
ACC.initials = function (name) {
  var words = ACC.cleanName(name).split(' ').filter(function (w) {
    return /(?:[0-9A-Za-z\xAA\xB2\xB3\xB5\xB9\xBA\xBC-\xBE\xC0-\xD6\xD8-\xF6\xF8-\u02C1\u02C6-\u02D1\u02E0-\u02E4\u02EC\u02EE\u0370-\u0374\u0376\u0377\u037A-\u037D\u037F\u0386\u0388-\u038A\u038C\u038E-\u03A1\u03A3-\u03F5\u03F7-\u0481\u048A-\u052F\u0531-\u0556\u0559\u0560-\u0588\u05D0-\u05EA\u05EF-\u05F2\u0620-\u064A\u0660-\u0669\u066E\u066F\u0671-\u06D3\u06D5\u06E5\u06E6\u06EE-\u06FC\u06FF\u0710\u0712-\u072F\u074D-\u07A5\u07B1\u07C0-\u07EA\u07F4\u07F5\u07FA\u0800-\u0815\u081A\u0824\u0828\u0840-\u0858\u0860-\u086A\u0870-\u0887\u0889-\u088E\u08A0-\u08C9\u0904-\u0939\u093D\u0950\u0958-\u0961\u0966-\u096F\u0971-\u0980\u0985-\u098C\u098F\u0990\u0993-\u09A8\u09AA-\u09B0\u09B2\u09B6-\u09B9\u09BD\u09CE\u09DC\u09DD\u09DF-\u09E1\u09E6-\u09F1\u09F4-\u09F9\u09FC\u0A05-\u0A0A\u0A0F\u0A10\u0A13-\u0A28\u0A2A-\u0A30\u0A32\u0A33\u0A35\u0A36\u0A38\u0A39\u0A59-\u0A5C\u0A5E\u0A66-\u0A6F\u0A72-\u0A74\u0A85-\u0A8D\u0A8F-\u0A91\u0A93-\u0AA8\u0AAA-\u0AB0\u0AB2\u0AB3\u0AB5-\u0AB9\u0ABD\u0AD0\u0AE0\u0AE1\u0AE6-\u0AEF\u0AF9\u0B05-\u0B0C\u0B0F\u0B10\u0B13-\u0B28\u0B2A-\u0B30\u0B32\u0B33\u0B35-\u0B39\u0B3D\u0B5C\u0B5D\u0B5F-\u0B61\u0B66-\u0B6F\u0B71-\u0B77\u0B83\u0B85-\u0B8A\u0B8E-\u0B90\u0B92-\u0B95\u0B99\u0B9A\u0B9C\u0B9E\u0B9F\u0BA3\u0BA4\u0BA8-\u0BAA\u0BAE-\u0BB9\u0BD0\u0BE6-\u0BF2\u0C05-\u0C0C\u0C0E-\u0C10\u0C12-\u0C28\u0C2A-\u0C39\u0C3D\u0C58-\u0C5A\u0C5D\u0C60\u0C61\u0C66-\u0C6F\u0C78-\u0C7E\u0C80\u0C85-\u0C8C\u0C8E-\u0C90\u0C92-\u0CA8\u0CAA-\u0CB3\u0CB5-\u0CB9\u0CBD\u0CDD\u0CDE\u0CE0\u0CE1\u0CE6-\u0CEF\u0CF1\u0CF2\u0D04-\u0D0C\u0D0E-\u0D10\u0D12-\u0D3A\u0D3D\u0D4E\u0D54-\u0D56\u0D58-\u0D61\u0D66-\u0D78\u0D7A-\u0D7F\u0D85-\u0D96\u0D9A-\u0DB1\u0DB3-\u0DBB\u0DBD\u0DC0-\u0DC6\u0DE6-\u0DEF\u0E01-\u0E30\u0E32\u0E33\u0E40-\u0E46\u0E50-\u0E59\u0E81\u0E82\u0E84\u0E86-\u0E8A\u0E8C-\u0EA3\u0EA5\u0EA7-\u0EB0\u0EB2\u0EB3\u0EBD\u0EC0-\u0EC4\u0EC6\u0ED0-\u0ED9\u0EDC-\u0EDF\u0F00\u0F20-\u0F33\u0F40-\u0F47\u0F49-\u0F6C\u0F88-\u0F8C\u1000-\u102A\u103F-\u1049\u1050-\u1055\u105A-\u105D\u1061\u1065\u1066\u106E-\u1070\u1075-\u1081\u108E\u1090-\u1099\u10A0-\u10C5\u10C7\u10CD\u10D0-\u10FA\u10FC-\u1248\u124A-\u124D\u1250-\u1256\u1258\u125A-\u125D\u1260-\u1288\u128A-\u128D\u1290-\u12B0\u12B2-\u12B5\u12B8-\u12BE\u12C0\u12C2-\u12C5\u12C8-\u12D6\u12D8-\u1310\u1312-\u1315\u1318-\u135A\u1369-\u137C\u1380-\u138F\u13A0-\u13F5\u13F8-\u13FD\u1401-\u166C\u166F-\u167F\u1681-\u169A\u16A0-\u16EA\u16EE-\u16F8\u1700-\u1711\u171F-\u1731\u1740-\u1751\u1760-\u176C\u176E-\u1770\u1780-\u17B3\u17D7\u17DC\u17E0-\u17E9\u17F0-\u17F9\u1810-\u1819\u1820-\u1878\u1880-\u1884\u1887-\u18A8\u18AA\u18B0-\u18F5\u1900-\u191E\u1946-\u196D\u1970-\u1974\u1980-\u19AB\u19B0-\u19C9\u19D0-\u19DA\u1A00-\u1A16\u1A20-\u1A54\u1A80-\u1A89\u1A90-\u1A99\u1AA7\u1B05-\u1B33\u1B45-\u1B4C\u1B50-\u1B59\u1B83-\u1BA0\u1BAE-\u1BE5\u1C00-\u1C23\u1C40-\u1C49\u1C4D-\u1C7D\u1C80-\u1C88\u1C90-\u1CBA\u1CBD-\u1CBF\u1CE9-\u1CEC\u1CEE-\u1CF3\u1CF5\u1CF6\u1CFA\u1D00-\u1DBF\u1E00-\u1F15\u1F18-\u1F1D\u1F20-\u1F45\u1F48-\u1F4D\u1F50-\u1F57\u1F59\u1F5B\u1F5D\u1F5F-\u1F7D\u1F80-\u1FB4\u1FB6-\u1FBC\u1FBE\u1FC2-\u1FC4\u1FC6-\u1FCC\u1FD0-\u1FD3\u1FD6-\u1FDB\u1FE0-\u1FEC\u1FF2-\u1FF4\u1FF6-\u1FFC\u2070\u2071\u2074-\u2079\u207F-\u2089\u2090-\u209C\u2102\u2107\u210A-\u2113\u2115\u2119-\u211D\u2124\u2126\u2128\u212A-\u212D\u212F-\u2139\u213C-\u213F\u2145-\u2149\u214E\u2150-\u2189\u2460-\u249B\u24EA-\u24FF\u2776-\u2793\u2C00-\u2CE4\u2CEB-\u2CEE\u2CF2\u2CF3\u2CFD\u2D00-\u2D25\u2D27\u2D2D\u2D30-\u2D67\u2D6F\u2D80-\u2D96\u2DA0-\u2DA6\u2DA8-\u2DAE\u2DB0-\u2DB6\u2DB8-\u2DBE\u2DC0-\u2DC6\u2DC8-\u2DCE\u2DD0-\u2DD6\u2DD8-\u2DDE\u2E2F\u3005-\u3007\u3021-\u3029\u3031-\u3035\u3038-\u303C\u3041-\u3096\u309D-\u309F\u30A1-\u30FA\u30FC-\u30FF\u3105-\u312F\u3131-\u318E\u3192-\u3195\u31A0-\u31BF\u31F0-\u31FF\u3220-\u3229\u3248-\u324F\u3251-\u325F\u3280-\u3289\u32B1-\u32BF\u3400-\u4DBF\u4E00-\uA48C\uA4D0-\uA4FD\uA500-\uA60C\uA610-\uA62B\uA640-\uA66E\uA67F-\uA69D\uA6A0-\uA6EF\uA717-\uA71F\uA722-\uA788\uA78B-\uA7CA\uA7D0\uA7D1\uA7D3\uA7D5-\uA7D9\uA7F2-\uA801\uA803-\uA805\uA807-\uA80A\uA80C-\uA822\uA830-\uA835\uA840-\uA873\uA882-\uA8B3\uA8D0-\uA8D9\uA8F2-\uA8F7\uA8FB\uA8FD\uA8FE\uA900-\uA925\uA930-\uA946\uA960-\uA97C\uA984-\uA9B2\uA9CF-\uA9D9\uA9E0-\uA9E4\uA9E6-\uA9FE\uAA00-\uAA28\uAA40-\uAA42\uAA44-\uAA4B\uAA50-\uAA59\uAA60-\uAA76\uAA7A\uAA7E-\uAAAF\uAAB1\uAAB5\uAAB6\uAAB9-\uAABD\uAAC0\uAAC2\uAADB-\uAADD\uAAE0-\uAAEA\uAAF2-\uAAF4\uAB01-\uAB06\uAB09-\uAB0E\uAB11-\uAB16\uAB20-\uAB26\uAB28-\uAB2E\uAB30-\uAB5A\uAB5C-\uAB69\uAB70-\uABE2\uABF0-\uABF9\uAC00-\uD7A3\uD7B0-\uD7C6\uD7CB-\uD7FB\uF900-\uFA6D\uFA70-\uFAD9\uFB00-\uFB06\uFB13-\uFB17\uFB1D\uFB1F-\uFB28\uFB2A-\uFB36\uFB38-\uFB3C\uFB3E\uFB40\uFB41\uFB43\uFB44\uFB46-\uFBB1\uFBD3-\uFD3D\uFD50-\uFD8F\uFD92-\uFDC7\uFDF0-\uFDFB\uFE70-\uFE74\uFE76-\uFEFC\uFF10-\uFF19\uFF21-\uFF3A\uFF41-\uFF5A\uFF66-\uFFBE\uFFC2-\uFFC7\uFFCA-\uFFCF\uFFD2-\uFFD7\uFFDA-\uFFDC]|\uD800[\uDC00-\uDC0B\uDC0D-\uDC26\uDC28-\uDC3A\uDC3C\uDC3D\uDC3F-\uDC4D\uDC50-\uDC5D\uDC80-\uDCFA\uDD07-\uDD33\uDD40-\uDD78\uDD8A\uDD8B\uDE80-\uDE9C\uDEA0-\uDED0\uDEE1-\uDEFB\uDF00-\uDF23\uDF2D-\uDF4A\uDF50-\uDF75\uDF80-\uDF9D\uDFA0-\uDFC3\uDFC8-\uDFCF\uDFD1-\uDFD5]|\uD801[\uDC00-\uDC9D\uDCA0-\uDCA9\uDCB0-\uDCD3\uDCD8-\uDCFB\uDD00-\uDD27\uDD30-\uDD63\uDD70-\uDD7A\uDD7C-\uDD8A\uDD8C-\uDD92\uDD94\uDD95\uDD97-\uDDA1\uDDA3-\uDDB1\uDDB3-\uDDB9\uDDBB\uDDBC\uDE00-\uDF36\uDF40-\uDF55\uDF60-\uDF67\uDF80-\uDF85\uDF87-\uDFB0\uDFB2-\uDFBA]|\uD802[\uDC00-\uDC05\uDC08\uDC0A-\uDC35\uDC37\uDC38\uDC3C\uDC3F-\uDC55\uDC58-\uDC76\uDC79-\uDC9E\uDCA7-\uDCAF\uDCE0-\uDCF2\uDCF4\uDCF5\uDCFB-\uDD1B\uDD20-\uDD39\uDD80-\uDDB7\uDDBC-\uDDCF\uDDD2-\uDE00\uDE10-\uDE13\uDE15-\uDE17\uDE19-\uDE35\uDE40-\uDE48\uDE60-\uDE7E\uDE80-\uDE9F\uDEC0-\uDEC7\uDEC9-\uDEE4\uDEEB-\uDEEF\uDF00-\uDF35\uDF40-\uDF55\uDF58-\uDF72\uDF78-\uDF91\uDFA9-\uDFAF]|\uD803[\uDC00-\uDC48\uDC80-\uDCB2\uDCC0-\uDCF2\uDCFA-\uDD23\uDD30-\uDD39\uDE60-\uDE7E\uDE80-\uDEA9\uDEB0\uDEB1\uDF00-\uDF27\uDF30-\uDF45\uDF51-\uDF54\uDF70-\uDF81\uDFB0-\uDFCB\uDFE0-\uDFF6]|\uD804[\uDC03-\uDC37\uDC52-\uDC6F\uDC71\uDC72\uDC75\uDC83-\uDCAF\uDCD0-\uDCE8\uDCF0-\uDCF9\uDD03-\uDD26\uDD36-\uDD3F\uDD44\uDD47\uDD50-\uDD72\uDD76\uDD83-\uDDB2\uDDC1-\uDDC4\uDDD0-\uDDDA\uDDDC\uDDE1-\uDDF4\uDE00-\uDE11\uDE13-\uDE2B\uDE3F\uDE40\uDE80-\uDE86\uDE88\uDE8A-\uDE8D\uDE8F-\uDE9D\uDE9F-\uDEA8\uDEB0-\uDEDE\uDEF0-\uDEF9\uDF05-\uDF0C\uDF0F\uDF10\uDF13-\uDF28\uDF2A-\uDF30\uDF32\uDF33\uDF35-\uDF39\uDF3D\uDF50\uDF5D-\uDF61]|\uD805[\uDC00-\uDC34\uDC47-\uDC4A\uDC50-\uDC59\uDC5F-\uDC61\uDC80-\uDCAF\uDCC4\uDCC5\uDCC7\uDCD0-\uDCD9\uDD80-\uDDAE\uDDD8-\uDDDB\uDE00-\uDE2F\uDE44\uDE50-\uDE59\uDE80-\uDEAA\uDEB8\uDEC0-\uDEC9\uDF00-\uDF1A\uDF30-\uDF3B\uDF40-\uDF46]|\uD806[\uDC00-\uDC2B\uDCA0-\uDCF2\uDCFF-\uDD06\uDD09\uDD0C-\uDD13\uDD15\uDD16\uDD18-\uDD2F\uDD3F\uDD41\uDD50-\uDD59\uDDA0-\uDDA7\uDDAA-\uDDD0\uDDE1\uDDE3\uDE00\uDE0B-\uDE32\uDE3A\uDE50\uDE5C-\uDE89\uDE9D\uDEB0-\uDEF8]|\uD807[\uDC00-\uDC08\uDC0A-\uDC2E\uDC40\uDC50-\uDC6C\uDC72-\uDC8F\uDD00-\uDD06\uDD08\uDD09\uDD0B-\uDD30\uDD46\uDD50-\uDD59\uDD60-\uDD65\uDD67\uDD68\uDD6A-\uDD89\uDD98\uDDA0-\uDDA9\uDEE0-\uDEF2\uDF02\uDF04-\uDF10\uDF12-\uDF33\uDF50-\uDF59\uDFB0\uDFC0-\uDFD4]|\uD808[\uDC00-\uDF99]|\uD809[\uDC00-\uDC6E\uDC80-\uDD43]|\uD80B[\uDF90-\uDFF0]|[\uD80C\uD81C-\uD820\uD822\uD840-\uD868\uD86A-\uD86C\uD86F-\uD872\uD874-\uD879\uD880-\uD883\uD885-\uD887][\uDC00-\uDFFF]|\uD80D[\uDC00-\uDC2F\uDC41-\uDC46]|\uD811[\uDC00-\uDE46]|\uD81A[\uDC00-\uDE38\uDE40-\uDE5E\uDE60-\uDE69\uDE70-\uDEBE\uDEC0-\uDEC9\uDED0-\uDEED\uDF00-\uDF2F\uDF40-\uDF43\uDF50-\uDF59\uDF5B-\uDF61\uDF63-\uDF77\uDF7D-\uDF8F]|\uD81B[\uDE40-\uDE96\uDF00-\uDF4A\uDF50\uDF93-\uDF9F\uDFE0\uDFE1\uDFE3]|\uD821[\uDC00-\uDFF7]|\uD823[\uDC00-\uDCD5\uDD00-\uDD08]|\uD82B[\uDFF0-\uDFF3\uDFF5-\uDFFB\uDFFD\uDFFE]|\uD82C[\uDC00-\uDD22\uDD32\uDD50-\uDD52\uDD55\uDD64-\uDD67\uDD70-\uDEFB]|\uD82F[\uDC00-\uDC6A\uDC70-\uDC7C\uDC80-\uDC88\uDC90-\uDC99]|\uD834[\uDEC0-\uDED3\uDEE0-\uDEF3\uDF60-\uDF78]|\uD835[\uDC00-\uDC54\uDC56-\uDC9C\uDC9E\uDC9F\uDCA2\uDCA5\uDCA6\uDCA9-\uDCAC\uDCAE-\uDCB9\uDCBB\uDCBD-\uDCC3\uDCC5-\uDD05\uDD07-\uDD0A\uDD0D-\uDD14\uDD16-\uDD1C\uDD1E-\uDD39\uDD3B-\uDD3E\uDD40-\uDD44\uDD46\uDD4A-\uDD50\uDD52-\uDEA5\uDEA8-\uDEC0\uDEC2-\uDEDA\uDEDC-\uDEFA\uDEFC-\uDF14\uDF16-\uDF34\uDF36-\uDF4E\uDF50-\uDF6E\uDF70-\uDF88\uDF8A-\uDFA8\uDFAA-\uDFC2\uDFC4-\uDFCB\uDFCE-\uDFFF]|\uD837[\uDF00-\uDF1E\uDF25-\uDF2A]|\uD838[\uDC30-\uDC6D\uDD00-\uDD2C\uDD37-\uDD3D\uDD40-\uDD49\uDD4E\uDE90-\uDEAD\uDEC0-\uDEEB\uDEF0-\uDEF9]|\uD839[\uDCD0-\uDCEB\uDCF0-\uDCF9\uDFE0-\uDFE6\uDFE8-\uDFEB\uDFED\uDFEE\uDFF0-\uDFFE]|\uD83A[\uDC00-\uDCC4\uDCC7-\uDCCF\uDD00-\uDD43\uDD4B\uDD50-\uDD59]|\uD83B[\uDC71-\uDCAB\uDCAD-\uDCAF\uDCB1-\uDCB4\uDD01-\uDD2D\uDD2F-\uDD3D\uDE00-\uDE03\uDE05-\uDE1F\uDE21\uDE22\uDE24\uDE27\uDE29-\uDE32\uDE34-\uDE37\uDE39\uDE3B\uDE42\uDE47\uDE49\uDE4B\uDE4D-\uDE4F\uDE51\uDE52\uDE54\uDE57\uDE59\uDE5B\uDE5D\uDE5F\uDE61\uDE62\uDE64\uDE67-\uDE6A\uDE6C-\uDE72\uDE74-\uDE77\uDE79-\uDE7C\uDE7E\uDE80-\uDE89\uDE8B-\uDE9B\uDEA1-\uDEA3\uDEA5-\uDEA9\uDEAB-\uDEBB]|\uD83C[\uDD00-\uDD0C]|\uD83E[\uDFF0-\uDFF9]|\uD869[\uDC00-\uDEDF\uDF00-\uDFFF]|\uD86D[\uDC00-\uDF39\uDF40-\uDFFF]|\uD86E[\uDC00-\uDC1D\uDC20-\uDFFF]|\uD873[\uDC00-\uDEA1\uDEB0-\uDFFF]|\uD87A[\uDC00-\uDFE0\uDFF0-\uDFFF]|\uD87B[\uDC00-\uDE5D]|\uD87E[\uDC00-\uDE1D]|\uD884[\uDC00-\uDF4A\uDF50-\uDFFF]|\uD888[\uDC00-\uDFAF])/.test(w);
  });
  var first = function first(w) {
    var m = Array.from(w).find(function (c) {
      return /(?:[0-9A-Za-z\xAA\xB2\xB3\xB5\xB9\xBA\xBC-\xBE\xC0-\xD6\xD8-\xF6\xF8-\u02C1\u02C6-\u02D1\u02E0-\u02E4\u02EC\u02EE\u0370-\u0374\u0376\u0377\u037A-\u037D\u037F\u0386\u0388-\u038A\u038C\u038E-\u03A1\u03A3-\u03F5\u03F7-\u0481\u048A-\u052F\u0531-\u0556\u0559\u0560-\u0588\u05D0-\u05EA\u05EF-\u05F2\u0620-\u064A\u0660-\u0669\u066E\u066F\u0671-\u06D3\u06D5\u06E5\u06E6\u06EE-\u06FC\u06FF\u0710\u0712-\u072F\u074D-\u07A5\u07B1\u07C0-\u07EA\u07F4\u07F5\u07FA\u0800-\u0815\u081A\u0824\u0828\u0840-\u0858\u0860-\u086A\u0870-\u0887\u0889-\u088E\u08A0-\u08C9\u0904-\u0939\u093D\u0950\u0958-\u0961\u0966-\u096F\u0971-\u0980\u0985-\u098C\u098F\u0990\u0993-\u09A8\u09AA-\u09B0\u09B2\u09B6-\u09B9\u09BD\u09CE\u09DC\u09DD\u09DF-\u09E1\u09E6-\u09F1\u09F4-\u09F9\u09FC\u0A05-\u0A0A\u0A0F\u0A10\u0A13-\u0A28\u0A2A-\u0A30\u0A32\u0A33\u0A35\u0A36\u0A38\u0A39\u0A59-\u0A5C\u0A5E\u0A66-\u0A6F\u0A72-\u0A74\u0A85-\u0A8D\u0A8F-\u0A91\u0A93-\u0AA8\u0AAA-\u0AB0\u0AB2\u0AB3\u0AB5-\u0AB9\u0ABD\u0AD0\u0AE0\u0AE1\u0AE6-\u0AEF\u0AF9\u0B05-\u0B0C\u0B0F\u0B10\u0B13-\u0B28\u0B2A-\u0B30\u0B32\u0B33\u0B35-\u0B39\u0B3D\u0B5C\u0B5D\u0B5F-\u0B61\u0B66-\u0B6F\u0B71-\u0B77\u0B83\u0B85-\u0B8A\u0B8E-\u0B90\u0B92-\u0B95\u0B99\u0B9A\u0B9C\u0B9E\u0B9F\u0BA3\u0BA4\u0BA8-\u0BAA\u0BAE-\u0BB9\u0BD0\u0BE6-\u0BF2\u0C05-\u0C0C\u0C0E-\u0C10\u0C12-\u0C28\u0C2A-\u0C39\u0C3D\u0C58-\u0C5A\u0C5D\u0C60\u0C61\u0C66-\u0C6F\u0C78-\u0C7E\u0C80\u0C85-\u0C8C\u0C8E-\u0C90\u0C92-\u0CA8\u0CAA-\u0CB3\u0CB5-\u0CB9\u0CBD\u0CDD\u0CDE\u0CE0\u0CE1\u0CE6-\u0CEF\u0CF1\u0CF2\u0D04-\u0D0C\u0D0E-\u0D10\u0D12-\u0D3A\u0D3D\u0D4E\u0D54-\u0D56\u0D58-\u0D61\u0D66-\u0D78\u0D7A-\u0D7F\u0D85-\u0D96\u0D9A-\u0DB1\u0DB3-\u0DBB\u0DBD\u0DC0-\u0DC6\u0DE6-\u0DEF\u0E01-\u0E30\u0E32\u0E33\u0E40-\u0E46\u0E50-\u0E59\u0E81\u0E82\u0E84\u0E86-\u0E8A\u0E8C-\u0EA3\u0EA5\u0EA7-\u0EB0\u0EB2\u0EB3\u0EBD\u0EC0-\u0EC4\u0EC6\u0ED0-\u0ED9\u0EDC-\u0EDF\u0F00\u0F20-\u0F33\u0F40-\u0F47\u0F49-\u0F6C\u0F88-\u0F8C\u1000-\u102A\u103F-\u1049\u1050-\u1055\u105A-\u105D\u1061\u1065\u1066\u106E-\u1070\u1075-\u1081\u108E\u1090-\u1099\u10A0-\u10C5\u10C7\u10CD\u10D0-\u10FA\u10FC-\u1248\u124A-\u124D\u1250-\u1256\u1258\u125A-\u125D\u1260-\u1288\u128A-\u128D\u1290-\u12B0\u12B2-\u12B5\u12B8-\u12BE\u12C0\u12C2-\u12C5\u12C8-\u12D6\u12D8-\u1310\u1312-\u1315\u1318-\u135A\u1369-\u137C\u1380-\u138F\u13A0-\u13F5\u13F8-\u13FD\u1401-\u166C\u166F-\u167F\u1681-\u169A\u16A0-\u16EA\u16EE-\u16F8\u1700-\u1711\u171F-\u1731\u1740-\u1751\u1760-\u176C\u176E-\u1770\u1780-\u17B3\u17D7\u17DC\u17E0-\u17E9\u17F0-\u17F9\u1810-\u1819\u1820-\u1878\u1880-\u1884\u1887-\u18A8\u18AA\u18B0-\u18F5\u1900-\u191E\u1946-\u196D\u1970-\u1974\u1980-\u19AB\u19B0-\u19C9\u19D0-\u19DA\u1A00-\u1A16\u1A20-\u1A54\u1A80-\u1A89\u1A90-\u1A99\u1AA7\u1B05-\u1B33\u1B45-\u1B4C\u1B50-\u1B59\u1B83-\u1BA0\u1BAE-\u1BE5\u1C00-\u1C23\u1C40-\u1C49\u1C4D-\u1C7D\u1C80-\u1C88\u1C90-\u1CBA\u1CBD-\u1CBF\u1CE9-\u1CEC\u1CEE-\u1CF3\u1CF5\u1CF6\u1CFA\u1D00-\u1DBF\u1E00-\u1F15\u1F18-\u1F1D\u1F20-\u1F45\u1F48-\u1F4D\u1F50-\u1F57\u1F59\u1F5B\u1F5D\u1F5F-\u1F7D\u1F80-\u1FB4\u1FB6-\u1FBC\u1FBE\u1FC2-\u1FC4\u1FC6-\u1FCC\u1FD0-\u1FD3\u1FD6-\u1FDB\u1FE0-\u1FEC\u1FF2-\u1FF4\u1FF6-\u1FFC\u2070\u2071\u2074-\u2079\u207F-\u2089\u2090-\u209C\u2102\u2107\u210A-\u2113\u2115\u2119-\u211D\u2124\u2126\u2128\u212A-\u212D\u212F-\u2139\u213C-\u213F\u2145-\u2149\u214E\u2150-\u2189\u2460-\u249B\u24EA-\u24FF\u2776-\u2793\u2C00-\u2CE4\u2CEB-\u2CEE\u2CF2\u2CF3\u2CFD\u2D00-\u2D25\u2D27\u2D2D\u2D30-\u2D67\u2D6F\u2D80-\u2D96\u2DA0-\u2DA6\u2DA8-\u2DAE\u2DB0-\u2DB6\u2DB8-\u2DBE\u2DC0-\u2DC6\u2DC8-\u2DCE\u2DD0-\u2DD6\u2DD8-\u2DDE\u2E2F\u3005-\u3007\u3021-\u3029\u3031-\u3035\u3038-\u303C\u3041-\u3096\u309D-\u309F\u30A1-\u30FA\u30FC-\u30FF\u3105-\u312F\u3131-\u318E\u3192-\u3195\u31A0-\u31BF\u31F0-\u31FF\u3220-\u3229\u3248-\u324F\u3251-\u325F\u3280-\u3289\u32B1-\u32BF\u3400-\u4DBF\u4E00-\uA48C\uA4D0-\uA4FD\uA500-\uA60C\uA610-\uA62B\uA640-\uA66E\uA67F-\uA69D\uA6A0-\uA6EF\uA717-\uA71F\uA722-\uA788\uA78B-\uA7CA\uA7D0\uA7D1\uA7D3\uA7D5-\uA7D9\uA7F2-\uA801\uA803-\uA805\uA807-\uA80A\uA80C-\uA822\uA830-\uA835\uA840-\uA873\uA882-\uA8B3\uA8D0-\uA8D9\uA8F2-\uA8F7\uA8FB\uA8FD\uA8FE\uA900-\uA925\uA930-\uA946\uA960-\uA97C\uA984-\uA9B2\uA9CF-\uA9D9\uA9E0-\uA9E4\uA9E6-\uA9FE\uAA00-\uAA28\uAA40-\uAA42\uAA44-\uAA4B\uAA50-\uAA59\uAA60-\uAA76\uAA7A\uAA7E-\uAAAF\uAAB1\uAAB5\uAAB6\uAAB9-\uAABD\uAAC0\uAAC2\uAADB-\uAADD\uAAE0-\uAAEA\uAAF2-\uAAF4\uAB01-\uAB06\uAB09-\uAB0E\uAB11-\uAB16\uAB20-\uAB26\uAB28-\uAB2E\uAB30-\uAB5A\uAB5C-\uAB69\uAB70-\uABE2\uABF0-\uABF9\uAC00-\uD7A3\uD7B0-\uD7C6\uD7CB-\uD7FB\uF900-\uFA6D\uFA70-\uFAD9\uFB00-\uFB06\uFB13-\uFB17\uFB1D\uFB1F-\uFB28\uFB2A-\uFB36\uFB38-\uFB3C\uFB3E\uFB40\uFB41\uFB43\uFB44\uFB46-\uFBB1\uFBD3-\uFD3D\uFD50-\uFD8F\uFD92-\uFDC7\uFDF0-\uFDFB\uFE70-\uFE74\uFE76-\uFEFC\uFF10-\uFF19\uFF21-\uFF3A\uFF41-\uFF5A\uFF66-\uFFBE\uFFC2-\uFFC7\uFFCA-\uFFCF\uFFD2-\uFFD7\uFFDA-\uFFDC]|\uD800[\uDC00-\uDC0B\uDC0D-\uDC26\uDC28-\uDC3A\uDC3C\uDC3D\uDC3F-\uDC4D\uDC50-\uDC5D\uDC80-\uDCFA\uDD07-\uDD33\uDD40-\uDD78\uDD8A\uDD8B\uDE80-\uDE9C\uDEA0-\uDED0\uDEE1-\uDEFB\uDF00-\uDF23\uDF2D-\uDF4A\uDF50-\uDF75\uDF80-\uDF9D\uDFA0-\uDFC3\uDFC8-\uDFCF\uDFD1-\uDFD5]|\uD801[\uDC00-\uDC9D\uDCA0-\uDCA9\uDCB0-\uDCD3\uDCD8-\uDCFB\uDD00-\uDD27\uDD30-\uDD63\uDD70-\uDD7A\uDD7C-\uDD8A\uDD8C-\uDD92\uDD94\uDD95\uDD97-\uDDA1\uDDA3-\uDDB1\uDDB3-\uDDB9\uDDBB\uDDBC\uDE00-\uDF36\uDF40-\uDF55\uDF60-\uDF67\uDF80-\uDF85\uDF87-\uDFB0\uDFB2-\uDFBA]|\uD802[\uDC00-\uDC05\uDC08\uDC0A-\uDC35\uDC37\uDC38\uDC3C\uDC3F-\uDC55\uDC58-\uDC76\uDC79-\uDC9E\uDCA7-\uDCAF\uDCE0-\uDCF2\uDCF4\uDCF5\uDCFB-\uDD1B\uDD20-\uDD39\uDD80-\uDDB7\uDDBC-\uDDCF\uDDD2-\uDE00\uDE10-\uDE13\uDE15-\uDE17\uDE19-\uDE35\uDE40-\uDE48\uDE60-\uDE7E\uDE80-\uDE9F\uDEC0-\uDEC7\uDEC9-\uDEE4\uDEEB-\uDEEF\uDF00-\uDF35\uDF40-\uDF55\uDF58-\uDF72\uDF78-\uDF91\uDFA9-\uDFAF]|\uD803[\uDC00-\uDC48\uDC80-\uDCB2\uDCC0-\uDCF2\uDCFA-\uDD23\uDD30-\uDD39\uDE60-\uDE7E\uDE80-\uDEA9\uDEB0\uDEB1\uDF00-\uDF27\uDF30-\uDF45\uDF51-\uDF54\uDF70-\uDF81\uDFB0-\uDFCB\uDFE0-\uDFF6]|\uD804[\uDC03-\uDC37\uDC52-\uDC6F\uDC71\uDC72\uDC75\uDC83-\uDCAF\uDCD0-\uDCE8\uDCF0-\uDCF9\uDD03-\uDD26\uDD36-\uDD3F\uDD44\uDD47\uDD50-\uDD72\uDD76\uDD83-\uDDB2\uDDC1-\uDDC4\uDDD0-\uDDDA\uDDDC\uDDE1-\uDDF4\uDE00-\uDE11\uDE13-\uDE2B\uDE3F\uDE40\uDE80-\uDE86\uDE88\uDE8A-\uDE8D\uDE8F-\uDE9D\uDE9F-\uDEA8\uDEB0-\uDEDE\uDEF0-\uDEF9\uDF05-\uDF0C\uDF0F\uDF10\uDF13-\uDF28\uDF2A-\uDF30\uDF32\uDF33\uDF35-\uDF39\uDF3D\uDF50\uDF5D-\uDF61]|\uD805[\uDC00-\uDC34\uDC47-\uDC4A\uDC50-\uDC59\uDC5F-\uDC61\uDC80-\uDCAF\uDCC4\uDCC5\uDCC7\uDCD0-\uDCD9\uDD80-\uDDAE\uDDD8-\uDDDB\uDE00-\uDE2F\uDE44\uDE50-\uDE59\uDE80-\uDEAA\uDEB8\uDEC0-\uDEC9\uDF00-\uDF1A\uDF30-\uDF3B\uDF40-\uDF46]|\uD806[\uDC00-\uDC2B\uDCA0-\uDCF2\uDCFF-\uDD06\uDD09\uDD0C-\uDD13\uDD15\uDD16\uDD18-\uDD2F\uDD3F\uDD41\uDD50-\uDD59\uDDA0-\uDDA7\uDDAA-\uDDD0\uDDE1\uDDE3\uDE00\uDE0B-\uDE32\uDE3A\uDE50\uDE5C-\uDE89\uDE9D\uDEB0-\uDEF8]|\uD807[\uDC00-\uDC08\uDC0A-\uDC2E\uDC40\uDC50-\uDC6C\uDC72-\uDC8F\uDD00-\uDD06\uDD08\uDD09\uDD0B-\uDD30\uDD46\uDD50-\uDD59\uDD60-\uDD65\uDD67\uDD68\uDD6A-\uDD89\uDD98\uDDA0-\uDDA9\uDEE0-\uDEF2\uDF02\uDF04-\uDF10\uDF12-\uDF33\uDF50-\uDF59\uDFB0\uDFC0-\uDFD4]|\uD808[\uDC00-\uDF99]|\uD809[\uDC00-\uDC6E\uDC80-\uDD43]|\uD80B[\uDF90-\uDFF0]|[\uD80C\uD81C-\uD820\uD822\uD840-\uD868\uD86A-\uD86C\uD86F-\uD872\uD874-\uD879\uD880-\uD883\uD885-\uD887][\uDC00-\uDFFF]|\uD80D[\uDC00-\uDC2F\uDC41-\uDC46]|\uD811[\uDC00-\uDE46]|\uD81A[\uDC00-\uDE38\uDE40-\uDE5E\uDE60-\uDE69\uDE70-\uDEBE\uDEC0-\uDEC9\uDED0-\uDEED\uDF00-\uDF2F\uDF40-\uDF43\uDF50-\uDF59\uDF5B-\uDF61\uDF63-\uDF77\uDF7D-\uDF8F]|\uD81B[\uDE40-\uDE96\uDF00-\uDF4A\uDF50\uDF93-\uDF9F\uDFE0\uDFE1\uDFE3]|\uD821[\uDC00-\uDFF7]|\uD823[\uDC00-\uDCD5\uDD00-\uDD08]|\uD82B[\uDFF0-\uDFF3\uDFF5-\uDFFB\uDFFD\uDFFE]|\uD82C[\uDC00-\uDD22\uDD32\uDD50-\uDD52\uDD55\uDD64-\uDD67\uDD70-\uDEFB]|\uD82F[\uDC00-\uDC6A\uDC70-\uDC7C\uDC80-\uDC88\uDC90-\uDC99]|\uD834[\uDEC0-\uDED3\uDEE0-\uDEF3\uDF60-\uDF78]|\uD835[\uDC00-\uDC54\uDC56-\uDC9C\uDC9E\uDC9F\uDCA2\uDCA5\uDCA6\uDCA9-\uDCAC\uDCAE-\uDCB9\uDCBB\uDCBD-\uDCC3\uDCC5-\uDD05\uDD07-\uDD0A\uDD0D-\uDD14\uDD16-\uDD1C\uDD1E-\uDD39\uDD3B-\uDD3E\uDD40-\uDD44\uDD46\uDD4A-\uDD50\uDD52-\uDEA5\uDEA8-\uDEC0\uDEC2-\uDEDA\uDEDC-\uDEFA\uDEFC-\uDF14\uDF16-\uDF34\uDF36-\uDF4E\uDF50-\uDF6E\uDF70-\uDF88\uDF8A-\uDFA8\uDFAA-\uDFC2\uDFC4-\uDFCB\uDFCE-\uDFFF]|\uD837[\uDF00-\uDF1E\uDF25-\uDF2A]|\uD838[\uDC30-\uDC6D\uDD00-\uDD2C\uDD37-\uDD3D\uDD40-\uDD49\uDD4E\uDE90-\uDEAD\uDEC0-\uDEEB\uDEF0-\uDEF9]|\uD839[\uDCD0-\uDCEB\uDCF0-\uDCF9\uDFE0-\uDFE6\uDFE8-\uDFEB\uDFED\uDFEE\uDFF0-\uDFFE]|\uD83A[\uDC00-\uDCC4\uDCC7-\uDCCF\uDD00-\uDD43\uDD4B\uDD50-\uDD59]|\uD83B[\uDC71-\uDCAB\uDCAD-\uDCAF\uDCB1-\uDCB4\uDD01-\uDD2D\uDD2F-\uDD3D\uDE00-\uDE03\uDE05-\uDE1F\uDE21\uDE22\uDE24\uDE27\uDE29-\uDE32\uDE34-\uDE37\uDE39\uDE3B\uDE42\uDE47\uDE49\uDE4B\uDE4D-\uDE4F\uDE51\uDE52\uDE54\uDE57\uDE59\uDE5B\uDE5D\uDE5F\uDE61\uDE62\uDE64\uDE67-\uDE6A\uDE6C-\uDE72\uDE74-\uDE77\uDE79-\uDE7C\uDE7E\uDE80-\uDE89\uDE8B-\uDE9B\uDEA1-\uDEA3\uDEA5-\uDEA9\uDEAB-\uDEBB]|\uD83C[\uDD00-\uDD0C]|\uD83E[\uDFF0-\uDFF9]|\uD869[\uDC00-\uDEDF\uDF00-\uDFFF]|\uD86D[\uDC00-\uDF39\uDF40-\uDFFF]|\uD86E[\uDC00-\uDC1D\uDC20-\uDFFF]|\uD873[\uDC00-\uDEA1\uDEB0-\uDFFF]|\uD87A[\uDC00-\uDFE0\uDFF0-\uDFFF]|\uD87B[\uDC00-\uDE5D]|\uD87E[\uDC00-\uDE1D]|\uD884[\uDC00-\uDF4A\uDF50-\uDFFF]|\uD888[\uDC00-\uDFAF])/.test(c);
    });
    return m ? m.toUpperCase() : '';
  };
  return words.slice(0, 2).map(first).join('');
};
ACC.status = function (profile, idn) {
  var p = ACC.cleanProfile(profile),
    claude = !!(idn && idn.live && idn.id),
    cname = idn && idn.name || '';
  if (p.out) return {
    kind: 'out',
    label: 'Signed out',
    aria: 'signed out on this device',
    claude: claude
  };
  if (!idn) return {
    kind: 'guest',
    label: p.name || 'Account',
    aria: 'not checked yet; opening this menu checks whether you are signed in to Claude',
    claude: false,
    unchecked: true
  };
  if (claude) {
    var nm = p.name || cname;
    return {
      kind: 'claude',
      label: nm || 'Signed in',
      aria: 'signed in to Claude' + (cname ? ' as ' + cname : ''),
      claude: claude
    };
  }
  return {
    kind: 'guest',
    label: p.name || 'Guest',
    aria: 'not signed in to Claude here',
    claude: claude
  };
};
ACC.backup = function (values, profile, now) {
  var bk = {
    t: now,
    stores: {},
    profile: {
      name: ACC.cleanName(profile && profile.name),
      color: ACC.colorOk(profile && profile.color) ? profile.color : 'teal'
    }
  };
  SY.STORES.forEach(function (s) {
    var v = values[s.k];
    if (typeof v === 'string' && v) bk.stores[s.k] = v;
  });
  return bk;
};
ACC.profileFrom = function (bk) {
  var p = bk && _typeof(bk) === 'object' && bk.profile && _typeof(bk.profile) === 'object' ? bk.profile : {};
  return {
    v: 1,
    name: ACC.cleanName(p.name),
    color: ACC.colorOk(p.color) ? p.color : 'teal',
    out: false
  };
};
ACC.signedOut = function (profile) {
  return {
    v: 1,
    name: '',
    color: ACC.colorOk(profile && profile.color) ? profile.color : 'teal',
    out: true
  };
};
ACC.blank = function (k, text) {
  if (typeof text !== 'string' || !text) return true;
  if (k !== 'comms-review-v1') return false;
  var j = null;
  try {
    j = JSON.parse(text);
  } catch (e) {
    return false;
  }
  var none = function none(o) {
    return !o || _typeof(o) !== 'object' || Object.keys(o).length === 0;
  };
  return !!j && _typeof(j) === 'object' && !!j.items && _typeof(j.items) === 'object' && none(j.items) && none(j.days) && none(j.cal) && !j.exam;
};
ACC.restorePlan = function (locals, man) {
  var pulls = [],
    diffs = [],
    same = [],
    remoteOnly = [];
  SY.STORES.forEach(function (s) {
    var L0 = locals[s.k],
      R = man && man.stores && man.stores[s.k] || null;
    var L = ACC.blank(s.k, L0) && !(R && typeof L0 === 'string' && R.h === SY.sig(L0)) ? null : L0,
      a = SY.plan(L, R, undefined);
    if (a === 'pull') {
      pulls.push(s.k);
    } else if (a === 'conflict') {
      diffs.push(s.k);
    } else if (a === 'same') {
      same.push(s.k);
    }
  });
  var has = man && man.stores ? Object.keys(man.stores).length : 0;
  return {
    pulls: pulls,
    diffs: diffs,
    same: same,
    copy: has > 0
  };
};
ACC.restoreText = function (plan) {
  var n = plan.pulls.length,
    d = plan.diffs.length;
  if (n && !d) return 'Signed in. Restored ' + n + ' ' + (n === 1 ? 'record' : 'records') + ' from your sync copy. Reloading the page…';
  if (n && d) return 'Signed in. Restored ' + n + ' ' + (n === 1 ? 'record' : 'records') + '. ' + d + ' ' + (d === 1 ? 'record on this device differs' : 'records on this device differ') + ' from your sync copy and ' + (d === 1 ? 'was' : 'were') + ' left alone; open Sync to choose. Reloading the page…';
  if (d) return 'Signed in. ' + d + ' ' + (d === 1 ? 'record on this device differs' : 'records on this device differ') + ' from your sync copy, so nothing was replaced. Open Sync to choose which to keep.';
  if (!plan.copy) return 'Signed in. No sync copy was found, so there was nothing to restore. Your progress stays on this device until you sync.';
  return 'Signed in. This device already matches your sync copy.';
};
export function accLoad() {
  var j = null;
  try {
    j = JSON.parse(localStorage.getItem(ACC.KEY));
  } catch (e) {}
  return ACC.cleanProfile(j);
}
export function accLoadSet() {
  var j = null;
  try {
    j = JSON.parse(localStorage.getItem(ACC.SKEY));
  } catch (e) {}
  var red = false;
  try {
    red = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  } catch (e) {}
  return ACC.cleanSettings(j, red);
}
export function useAccount() {
  var _useState543 = useState(accLoad),
    _useState544 = _slicedToArray(_useState543, 2),
    acc = _useState544[0],
    setAccRaw = _useState544[1],
    _useState545 = useState(accLoadSet),
    _useState546 = _slicedToArray(_useState545, 2),
    set = _useState546[0],
    setSetRaw = _useState546[1];
  var setAcc = useCallback(function (f) {
    return setAccRaw(function (p) {
      var n = ACC.cleanProfile(typeof f === 'function' ? f(p) : f);
      try {
        localStorage.setItem(ACC.KEY, JSON.stringify(n));
      } catch (e) {}
      return n;
    });
  }, []);
  var setSet = useCallback(function (f) {
    return setSetRaw(function (p) {
      var n = ACC.cleanSettings(typeof f === 'function' ? f(p) : f, false);
      try {
        localStorage.setItem(ACC.SKEY, JSON.stringify(n));
      } catch (e) {}
      return n;
    });
  }, []);
  return {
    acc: acc,
    setAcc: setAcc,
    set: set,
    setSet: setSet
  };
}
export function acctCap() {
  return _acctCap.apply(this, arguments);
}
export function _acctCap() {
  _acctCap = _asyncToGenerator(_regeneratorRuntime().mark(function _callee17() {
    var _yield$Promise$all3, _yield$Promise$all4, db, user, uid;
    return _regeneratorRuntime().wrap(function _callee17$(_context17) {
      while (1) switch (_context17.prev = _context17.next) {
        case 0:
          if (syLive()) {
            _context17.next = 2;
            break;
          }
          return _context17.abrupt("return", null);
        case 2:
          _context17.prev = 2;
          _context17.next = 5;
          return Promise.all([window.claude.use('db'), window.claude.use('user')]);
        case 5:
          _yield$Promise$all3 = _context17.sent;
          _yield$Promise$all4 = _slicedToArray(_yield$Promise$all3, 2);
          db = _yield$Promise$all4[0];
          user = _yield$Promise$all4[1];
          if (!(db && user)) {
            _context17.next = 15;
            break;
          }
          _context17.next = 12;
          return user.id();
        case 12:
          _context17.t0 = _context17.sent;
          _context17.next = 16;
          break;
        case 15:
          _context17.t0 = null;
        case 16:
          uid = _context17.t0;
          return _context17.abrupt("return", db && uid ? {
            db: db,
            uid: uid
          } : null);
        case 20:
          _context17.prev = 20;
          _context17.t1 = _context17["catch"](2);
          return _context17.abrupt("return", null);
        case 23:
        case "end":
          return _context17.stop();
      }
    }, _callee17, null, [[2, 20]]);
  }));
  return _acctCap.apply(this, arguments);
}
export function acctWho() {
  return _acctWho.apply(this, arguments);
}
export function _acctWho() {
  _acctWho = _asyncToGenerator(_regeneratorRuntime().mark(function _callee18() {
    var user, me;
    return _regeneratorRuntime().wrap(function _callee18$(_context18) {
      while (1) switch (_context18.prev = _context18.next) {
        case 0:
          if (syLive()) {
            _context18.next = 2;
            break;
          }
          return _context18.abrupt("return", {
            live: false,
            id: null,
            name: '',
            avatar: '',
            color: ''
          });
        case 2:
          _context18.prev = 2;
          _context18.next = 5;
          return syT(window.claude.use('user'), 10000);
        case 5:
          user = _context18.sent;
          if (user) {
            _context18.next = 8;
            break;
          }
          return _context18.abrupt("return", {
            live: true,
            id: null,
            name: '',
            avatar: '',
            color: ''
          });
        case 8:
          if (!(typeof user.me === 'function')) {
            _context18.next = 14;
            break;
          }
          _context18.next = 11;
          return syT(user.me(), 10000);
        case 11:
          _context18.t0 = _context18.sent;
          _context18.next = 18;
          break;
        case 14:
          _context18.next = 16;
          return user.id();
        case 16:
          _context18.t1 = _context18.sent;
          _context18.t0 = {
            id: _context18.t1
          };
        case 18:
          me = _context18.t0;
          return _context18.abrupt("return", {
            live: true,
            id: me && me.id ? String(me.id) : null,
            name: me && typeof me.name === 'string' ? me.name : '',
            avatar: me && typeof me.avatarUrl === 'string' ? me.avatarUrl : '',
            color: me && typeof me.color === 'string' ? me.color : ''
          });
        case 22:
          _context18.prev = 22;
          _context18.t2 = _context18["catch"](2);
          return _context18.abrupt("return", {
            live: true,
            id: null,
            name: '',
            avatar: '',
            color: ''
          });
        case 25:
        case "end":
          return _context18.stop();
      }
    }, _callee18, null, [[2, 22]]);
  }));
  return _acctWho.apply(this, arguments);
}
export function acctRestore() {
  return _acctRestore.apply(this, arguments);
}
export function _acctRestore() {
  _acctRestore = _asyncToGenerator(_regeneratorRuntime().mark(function _callee19() {
    var c, man, locals, plan, pairs, pl, now, _iterator24, _step24, k, rt, real, meta;
    return _regeneratorRuntime().wrap(function _callee19$(_context19) {
      while (1) switch (_context19.prev = _context19.next) {
        case 0:
          syFlush();
          _context19.next = 3;
          return acctCap();
        case 3:
          c = _context19.sent;
          if (c) {
            _context19.next = 6;
            break;
          }
          return _context19.abrupt("return", {
            ok: false,
            t: 'Signing in needs this page open inside Claude, with you signed in to Claude and the page allowed to save data. Nothing was changed.'
          });
        case 6:
          _context19.prev = 6;
          _context19.next = 9;
          return syReadMan(c.db, c.uid);
        case 9:
          man = _context19.sent;
          _context19.next = 15;
          break;
        case 12:
          _context19.prev = 12;
          _context19.t0 = _context19["catch"](6);
          return _context19.abrupt("return", {
            ok: false,
            t: syErr(_context19.t0)
          });
        case 15:
          locals = {};
          SY.STORES.forEach(function (s) {
            locals[s.k] = syRead(s.k);
          });
          plan = ACC.restorePlan(locals, man), pairs = [], pl = {}, now = Date.now();
          _context19.prev = 18;
          _iterator24 = _createForOfIteratorHelper(plan.pulls);
          _context19.prev = 20;
          _iterator24.s();
        case 22:
          if ((_step24 = _iterator24.n()).done) {
            _context19.next = 30;
            break;
          }
          k = _step24.value;
          _context19.next = 26;
          return syReadStore(c.db, c.uid, k, man);
        case 26:
          rt = _context19.sent;
          if (rt != null && SY.check(k, rt).ok) {
            pairs.push([k, rt]);
            pl[k] = {
              h: SY.sig(rt),
              t: now
            };
          }
        case 28:
          _context19.next = 22;
          break;
        case 30:
          _context19.next = 35;
          break;
        case 32:
          _context19.prev = 32;
          _context19.t1 = _context19["catch"](20);
          _iterator24.e(_context19.t1);
        case 35:
          _context19.prev = 35;
          _iterator24.f();
          return _context19.finish(35);
        case 38:
          _context19.next = 43;
          break;
        case 40:
          _context19.prev = 40;
          _context19.t2 = _context19["catch"](18);
          return _context19.abrupt("return", {
            ok: false,
            t: syErr(_context19.t2)
          });
        case 43:
          real = {
            pulls: pairs.map(function (p) {
              return p[0];
            }),
            diffs: plan.diffs,
            same: plan.same,
            copy: plan.copy
          };
          if (!pairs.length) {
            _context19.next = 50;
            break;
          }
          if (syApply(pairs)) {
            _context19.next = 47;
            break;
          }
          return _context19.abrupt("return", {
            ok: false,
            t: 'This device could not store the sync copy, so nothing was changed.'
          });
        case 47:
          meta = syMeta();
          Object.assign(meta.st, pl);
          syMetaSave();
        case 50:
          return _context19.abrupt("return", {
            ok: true,
            t: ACC.restoreText(real),
            reload: pairs.length > 0,
            needSync: plan.diffs.length > 0
          });
        case 51:
        case "end":
          return _context19.stop();
      }
    }, _callee19, null, [[6, 12], [18, 40], [20, 32, 35, 38]]);
  }));
  return _acctRestore.apply(this, arguments);
}
export function acctSignOut(profile) {
  syFlush();
  var values = {};
  SY.STORES.forEach(function (s) {
    values[s.k] = syRead(s.k);
  });
  var bk = ACC.backup(values, profile, Date.now());
  try {
    localStorage.setItem(SY.BK, JSON.stringify(bk));
  } catch (e) {
    return false;
  }
  window.__syHold = true;
  try {
    SY.STORES.forEach(function (s) {
      return localStorage.removeItem(s.k);
    });
    localStorage.setItem(ACC.KEY, JSON.stringify(ACC.signedOut(profile)));
    var m = syMeta();
    m.st = {};
    syMetaSave();
  } catch (e) {
    SY.STORES.forEach(function (s) {
      try {
        if (bk.stores[s.k] != null) localStorage.setItem(s.k, bk.stores[s.k]);
      } catch (_) {}
    });
    try {
      localStorage.setItem(ACC.KEY, JSON.stringify(ACC.cleanProfile(profile)));
    } catch (_) {}
    window.__syHold = false;
    return false;
  }
  return true;
}
export function acctUndo() {
  var raw = null;
  try {
    raw = JSON.parse(localStorage.getItem(SY.BK));
  } catch (e) {}
  var b = syBackup();
  if (!b) return false;
  var prof = ACC.profileFrom(raw);
  if (!syApply(Object.keys(b.stores).map(function (k) {
    return [k, b.stores[k]];
  }))) return false;
  try {
    localStorage.removeItem(SY.BK);
    localStorage.setItem(ACC.KEY, JSON.stringify(prof));
  } catch (e) {}
  return true;
}
export function AcAvatar(_ref307) {
  var name = _ref307.name,
    color = _ref307.color,
    img = _ref307.img,
    _ref307$size = _ref307.size,
    size = _ref307$size === void 0 ? 24 : _ref307$size;
  var ini = ACC.initials(name);
  return React.createElement("span", {
    "aria-hidden": "true",
    style: {
      width: size,
      height: size,
      borderRadius: '50%',
      background: ini ? ACC.hex(color) : 'var(--panel2)',
      color: ini ? '#0b0e11' : 'var(--dim)',
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontSize: Math.round(size * 0.42),
      fontWeight: 700,
      fontFamily: 'var(--sans)',
      letterSpacing: 0,
      flex: 'none',
      overflow: 'hidden',
      border: '1px solid var(--line)'
    }
  }, ini ? ini : img ? React.createElement("img", {
    src: img,
    alt: "",
    width: size,
    height: size,
    style: {
      width: '100%',
      height: '100%',
      objectFit: 'cover'
    }
  }) : React.createElement(Icon, {
    name: "User",
    size: Math.round(size * 0.6)
  }));
}
export var AC_TABS = [['profile', 'Profile'], ['settings', 'Settings'], ['account', 'Account']];
export function AcTabs(_ref308) {
  var cur = _ref308.cur,
    onChange = _ref308.onChange;
  var key = function key(e) {
    var i = AC_TABS.findIndex(function (t) {
      return t[0] === cur;
    });
    if (e.key === 'ArrowRight') {
      onChange(AC_TABS[(i + 1) % AC_TABS.length][0]);
      e.preventDefault();
    }
    if (e.key === 'ArrowLeft') {
      onChange(AC_TABS[(i + AC_TABS.length - 1) % AC_TABS.length][0]);
      e.preventDefault();
    }
  };
  return React.createElement("div", {
    role: "tablist",
    "aria-label": "Account menu sections",
    className: "flex flex-wrap gap-1",
    onKeyDown: key
  }, AC_TABS.map(function (_ref309) {
    var _ref310 = _slicedToArray(_ref309, 2),
      id = _ref310[0],
      l = _ref310[1];
    return React.createElement("button", {
      key: id,
      role: "tab",
      id: 'ac-t-' + id,
      "aria-selected": cur === id,
      "aria-controls": "ac-p",
      tabIndex: cur === id ? 0 : -1,
      className: "btn ".concat(cur === id ? 'on cy' : ''),
      onClick: function onClick() {
        return onChange(id);
      }
    }, l);
  }));
}
export function AccountMenu(_ref311) {
  var A = _ref311.A,
    go = _ref311.go,
    onResetBench = _ref311.onResetBench;
  var acc = A.acc,
    setAcc = A.setAcc,
    set = A.set,
    setSet = A.setSet;
  var _useState547 = useState(false),
    _useState548 = _slicedToArray(_useState547, 2),
    open = _useState548[0],
    setOpen = _useState548[1],
    _useState549 = useState('profile'),
    _useState550 = _slicedToArray(_useState549, 2),
    tab = _useState550[0],
    setTab = _useState550[1],
    _useState551 = useState(null),
    _useState552 = _slicedToArray(_useState551, 2),
    idn = _useState552[0],
    setIdn = _useState552[1],
    _useState553 = useState(0),
    _useState554 = _slicedToArray(_useState553, 2),
    tick = _useState554[0],
    setTick = _useState554[1],
    _useState555 = useState(false),
    _useState556 = _slicedToArray(_useState555, 2),
    asked = _useState556[0],
    setAsked = _useState556[1];
  var _useState557 = useState(null),
    _useState558 = _slicedToArray(_useState557, 2),
    msg = _useState558[0],
    setMsg = _useState558[1],
    _useState559 = useState(false),
    _useState560 = _slicedToArray(_useState559, 2),
    busy = _useState560[0],
    setBusy = _useState560[1],
    _useState561 = useState(null),
    _useState562 = _slicedToArray(_useState561, 2),
    ask = _useState562[0],
    setAsk = _useState562[1],
    _useState563 = useState(acc.name),
    _useState564 = _slicedToArray(_useState563, 2),
    draft = _useState564[0],
    setDraft = _useState564[1],
    _useState565 = useState(function () {
      return syBackup();
    }),
    _useState566 = _slicedToArray(_useState565, 2),
    bk = _useState566[0],
    setBk = _useState566[1];
  var wrap = useRef(null),
    btn = useRef(null),
    panel = useRef(null);
  useEffect(function () {
    if (!asked) return;
    var dead = false;
    acctWho().then(function (w) {
      if (!dead) setIdn(w);
    });
    return function () {
      dead = true;
    };
  }, [tick, asked]);
  var st = ACC.status(acc, idn);
  var cname = idn && idn.name ? idn.name : '';
  useEffect(function () {
    if (open && panel.current) {
      var t = panel.current.querySelector('[role=tab][aria-selected=true]');
      if (t) t.focus();
    }
  }, [open]);
  useEffect(function () {
    if (!open) return;
    var h = function h(e) {
      if (wrap.current && !wrap.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', h);
    document.addEventListener('touchstart', h, {
      passive: true
    });
    return function () {
      document.removeEventListener('mousedown', h);
      document.removeEventListener('touchstart', h);
    };
  }, [open]);
  var onKey = function onKey(e) {
    if (e.key === 'Escape' && open) {
      setOpen(false);
      setAsk(null);
      if (btn.current) btn.current.focus();
      e.stopPropagation();
    }
  };
  var onBlur = function onBlur(e) {
    if (open && wrap.current && e.relatedTarget && !wrap.current.contains(e.relatedTarget)) setOpen(false);
  };
  var toggle = function toggle() {
    setAsked(true);
    setOpen(function (o) {
      return !o;
    });
    setAsk(null);
    setMsg(null);
    setBk(syBackup());
  };
  var pickTab = function pickTab(t) {
    setTab(t);
    setAsk(null);
    setMsg(null);
  };
  var goSec = function goSec(id) {
    setOpen(false);
    setAsk(null);
    if (go) go(id);
  };
  var signIn = function () {
    var _ref312 = _asyncToGenerator(_regeneratorRuntime().mark(function _callee8() {
      var r;
      return _regeneratorRuntime().wrap(function _callee8$(_context8) {
        while (1) switch (_context8.prev = _context8.next) {
          case 0:
            setBusy(true);
            setMsg(null);
            _context8.next = 4;
            return acctRestore();
          case 4:
            r = _context8.sent;
            if (r.ok) setAcc(function (p) {
              return _objectSpread(_objectSpread({}, p), {}, {
                out: false
              });
            });
            setMsg({
              ok: r.ok,
              t: r.t,
              sync: !!r.needSync
            });
            setBusy(false);
            setBk(syBackup());
            if (r.ok && r.reload) syReload();
          case 10:
          case "end":
            return _context8.stop();
        }
      }, _callee8);
    }));
    return function signIn() {
      return _ref312.apply(this, arguments);
    };
  }();
  var signOut = function signOut() {
    if (!acctSignOut(acc)) {
      setMsg({
        ok: false,
        t: 'This device could not set a copy aside, so nothing was removed.'
      });
      setAsk(null);
      return;
    }
    setAcc(function () {
      return ACC.signedOut(acc);
    });
    setAsk(null);
    setDraft('');
    setMsg({
      ok: true,
      t: 'Signed out of this device. Reloading the page…'
    });
    syReload();
  };
  var undo = function undo() {
    if (!acctUndo()) {
      setMsg({
        ok: false,
        t: 'This device could not put the earlier copy back, so nothing was changed.'
      });
      setAsk(null);
      return;
    }
    setMsg({
      ok: true,
      t: 'Put back. Reloading the page…'
    });
    setAsk(null);
    syReload();
  };
  var guestOn = function guestOn() {
    setAcc(function (p) {
      return _objectSpread(_objectSpread({}, p), {}, {
        out: false
      });
    });
    setMsg({
      ok: true,
      t: 'Continuing as a guest. Your progress is kept in this browser only.'
    });
  };
  var recheck = function recheck() {
    setMsg({
      ok: true,
      t: 'Checking again…'
    });
    setIdn(null);
    setTick(function (t) {
      return t + 1;
    });
  };
  var resetBench = function resetBench() {
    if (onResetBench) onResetBench();
    setAsk(null);
    setMsg({
      ok: true,
      t: 'The bench is back at its starting values.'
    });
  };
  var resetSet = function resetSet() {
    setSet({
      v: 1,
      chips: true,
      smooth: true
    });
    setMsg({
      ok: true,
      t: 'Settings restored to their defaults.'
    });
  };
  var Yn = function Yn(_ref313) {
    var what = _ref313.what,
      label = _ref313.label,
      onYes = _ref313.onYes;
    return ask === what ? React.createElement("span", {
      className: "flex flex-wrap items-center gap-2 text-[12.5px] mt-1.5"
    }, label, " ", React.createElement("button", {
      className: "btn on am",
      disabled: busy,
      onClick: onYes
    }, "Yes"), React.createElement("button", {
      className: "btn",
      onClick: function onClick() {
        return setAsk(null);
      }
    }, "Cancel")) : null;
  };
  var ident = React.createElement("div", {
    className: "flex items-center gap-3 min-w-0 px-3 py-3 border-b",
    style: {
      borderColor: 'var(--line)'
    }
  }, React.createElement(AcAvatar, {
    name: acc.name,
    color: acc.color,
    img: idn && idn.avatar && st.kind !== 'out' ? idn.avatar : '',
    size: 40
  }), React.createElement("div", {
    className: "min-w-0"
  }, React.createElement("div", {
    className: "text-[14px] font-semibold truncate",
    "data-ac-name": true
  }, acc.name || st.kind === 'claude' && cname || st.label), React.createElement("div", {
    className: "text-[12px] d leading-snug",
    "data-ac-state": true
  }, st.kind === 'out' ? 'Signed out on this device' : st.kind === 'claude' ? 'Signed in to Claude' + (cname && acc.name ? ' as ' + cname : '') : idn === null ? 'Checking…' : 'Not signed in to Claude here')));
  return React.createElement("div", {
    ref: wrap,
    className: "relative",
    onKeyDown: onKey,
    onBlur: onBlur
  }, React.createElement("button", {
    ref: btn,
    id: "acct-btn",
    className: "btn flex items-center gap-2",
    "aria-haspopup": "dialog",
    "aria-expanded": open,
    "aria-controls": "acct-panel",
    "aria-label": 'Account and settings. You are ' + st.aria + '.',
    onClick: toggle,
    style: {
      padding: '4px 8px',
      textTransform: 'none',
      letterSpacing: 0
    }
  }, React.createElement(AcAvatar, {
    name: acc.name,
    color: acc.color,
    img: idn && idn.avatar && st.kind !== 'out' ? idn.avatar : '',
    size: 24
  }), React.createElement("span", {
    className: "hidden sm:inline truncate text-[13px]",
    style: {
      maxWidth: 140
    },
    "data-ac-label": true
  }, st.label), React.createElement(Icon, {
    name: "ChevronDown",
    size: 14
  })), open && React.createElement("div", {
    id: "acct-panel",
    ref: panel,
    role: "dialog",
    "aria-label": "Account and settings",
    className: "panel",
    style: {
      position: 'absolute',
      right: 0,
      top: 'calc(100% + 8px)',
      width: 'min(380px, calc(100vw - 24px))',
      maxHeight: 'calc(100vh - var(--hh,56px) - 24px)',
      overflowY: 'auto',
      zIndex: 30,
      boxShadow: '0 14px 36px rgba(0,0,0,.6)',
      background: 'var(--panel)'
    }
  }, ident, React.createElement("div", {
    className: "p-3 grid gap-3 grid-cols-[minmax(0,1fr)]"
  }, React.createElement(AcTabs, {
    cur: tab,
    onChange: pickTab
  }), React.createElement("div", {
    role: "tabpanel",
    id: "ac-p",
    "aria-labelledby": 'ac-t-' + tab,
    className: "min-w-0 grid gap-3 grid-cols-[minmax(0,1fr)]"
  }, tab === 'profile' && React.createElement(React.Fragment, null, React.createElement("div", {
    className: "grid gap-1"
  }, React.createElement("label", {
    htmlFor: "ac-name",
    className: "lab"
  }, "Your name"), React.createElement("input", {
    id: "ac-name",
    type: "text",
    autoComplete: "off",
    maxLength: ACC.NAMEMAX,
    value: draft,
    placeholder: "for example Kurt",
    className: "text-[13px]",
    style: F_INPUT,
    onChange: function onChange(e) {
      setDraft(e.target.value);
      var v = ACC.cleanName(e.target.value);
      setAcc(function (p) {
        return _objectSpread(_objectSpread({}, p), {}, {
          name: v
        });
      });
    },
    onBlur: function onBlur() {
      return setDraft(ACC.cleanName(draft));
    }
  }), React.createElement("div", {
    className: "d text-[11.5px] leading-snug"
  }, "Shown in the header. Saved in this browser only; it is not sent anywhere.")), React.createElement("div", {
    className: "grid gap-1"
  }, React.createElement("div", {
    className: "lab",
    id: "ac-col-l"
  }, "Colour"), React.createElement("div", {
    role: "radiogroup",
    "aria-labelledby": "ac-col-l",
    className: "flex flex-wrap gap-2"
  }, ACC.COLORS.map(function (_ref314) {
    var _ref315 = _slicedToArray(_ref314, 3),
      id = _ref315[0],
      hex = _ref315[1],
      nm = _ref315[2];
    return React.createElement("button", {
      key: id,
      role: "radio",
      "aria-checked": acc.color === id,
      "aria-label": nm,
      title: nm,
      onClick: function onClick() {
        return setAcc(function (p) {
          return _objectSpread(_objectSpread({}, p), {}, {
            color: id
          });
        });
      },
      style: {
        width: 28,
        height: 28,
        borderRadius: '50%',
        background: hex,
        border: acc.color === id ? '2px solid var(--ink)' : '2px solid transparent',
        boxShadow: acc.color === id ? '0 0 0 2px var(--panel)' : 'none',
        cursor: 'pointer'
      }
    });
  }))), React.createElement("div", {
    className: "inset p-2.5 text-[12.5px] leading-snug"
  }, React.createElement("div", {
    className: "lab mb-0.5"
  }, "Claude account"), idn === null ? 'Checking…' : st.claude ? cname ? 'Signed in as ' + cname + '.' : 'Signed in. Claude has not shared a name with this page.' : 'Not signed in here. This page sees no Claude account, which is normal in a saved offline copy.')), tab === 'settings' && React.createElement(React.Fragment, null, React.createElement(Check, {
    id: "ac-chips",
    label: "Show the live readouts in the header",
    hint: "Mode, carrier frequency, IF, SNR and capacity. Turn off for a cleaner header on a small screen.",
    value: set.chips,
    onChange: function onChange(v) {
      return setSet(function (p) {
        return _objectSpread(_objectSpread({}, p), {}, {
          chips: v
        });
      });
    }
  }), React.createElement(Check, {
    id: "ac-smooth",
    label: "Scroll smoothly when you change module",
    hint: "Starts off if your system asks for reduced motion.",
    value: set.smooth,
    onChange: function onChange(v) {
      return setSet(function (p) {
        return _objectSpread(_objectSpread({}, p), {}, {
          smooth: v
        });
      });
    }
  }), React.createElement("div", {
    className: "grid gap-1.5 pt-1 border-t",
    style: {
      borderColor: 'var(--line)'
    }
  }, React.createElement("div", {
    className: "flex flex-wrap gap-2"
  }, React.createElement("button", {
    className: "btn",
    onClick: function onClick() {
      setMsg(null);
      setAsk(ask === 'bench' ? null : 'bench');
    }
  }, React.createElement("span", {
    className: "inline-flex items-center gap-1"
  }, React.createElement(Icon, {
    name: "RotateCcw",
    size: 13
  }), "Reset the bench\u2026")), React.createElement("button", {
    className: "btn",
    onClick: resetSet
  }, "Default settings")), React.createElement(Yn, {
    what: "bench",
    label: "Put every control of Sections 1 to 4 back to its starting value? Your progress and answers are not touched.",
    onYes: resetBench
  }), React.createElement("div", {
    className: "d text-[11.5px] leading-snug"
  }, "Settings are saved in this browser only.")), React.createElement("div", {
    className: "flex flex-wrap gap-2"
  }, React.createElement("button", {
    className: "btn",
    onClick: function onClick() {
      return goSec('m14');
    }
  }, "Progress file and sync\u2026"), React.createElement("button", {
    className: "btn",
    onClick: function onClick() {
      return goSec('m11');
    }
  }, "Weak-spots review\u2026"))), tab === 'account' && React.createElement(React.Fragment, null, React.createElement("div", {
    className: "text-[12.5px] leading-relaxed"
  }, st.kind === 'out' && React.createElement("p", {
    className: "m-0"
  }, "You are signed out on this device. Your name and progress were removed from this browser. Anything you synced is still in your sync copy."), st.kind === 'claude' && React.createElement("p", {
    className: "m-0"
  }, "Claude says you are ", cname ? React.createElement("b", null, cname) : 'signed in', ". Your progress is kept in this browser; use sync to keep it in step across devices."), st.kind === 'guest' && React.createElement("p", {
    className: "m-0"
  }, idn === null ? 'Checking whether Claude can see who you are…' : 'This page cannot see a Claude account here. That is normal in a saved offline copy, or when you are not signed in to Claude. Your progress is kept in this browser only.'), React.createElement("p", {
    className: "m-0 mt-1.5 d text-[11.5px]"
  }, "Signing out here does not sign you out of Claude. It only clears this browser.")), React.createElement("div", {
    className: "flex flex-wrap gap-2"
  }, st.kind === 'out' && React.createElement("button", {
    className: "btn on cy",
    disabled: busy,
    onClick: signIn
  }, React.createElement("span", {
    className: "inline-flex items-center gap-1"
  }, React.createElement(Icon, {
    name: "LogIn",
    size: 13
  }), "Sign in")), st.kind === 'out' && React.createElement("button", {
    className: "btn",
    disabled: busy,
    onClick: guestOn
  }, "Continue as guest"), st.kind === 'out' && bk && React.createElement("button", {
    className: "btn",
    disabled: busy,
    onClick: function onClick() {
      setMsg(null);
      setAsk(ask === 'undo' ? null : 'undo');
    }
  }, "Undo sign-out\u2026"), st.kind === 'guest' && React.createElement("button", {
    className: "btn",
    disabled: busy,
    onClick: recheck
  }, React.createElement("span", {
    className: "inline-flex items-center gap-1"
  }, React.createElement(Icon, {
    name: "RefreshCw",
    size: 13
  }), "Check again")), st.kind !== 'out' && React.createElement("button", {
    className: "btn",
    disabled: busy,
    onClick: function onClick() {
      setMsg(null);
      setAsk(ask === 'out' ? null : 'out');
    }
  }, React.createElement("span", {
    className: "inline-flex items-center gap-1"
  }, React.createElement(Icon, {
    name: "LogOut",
    size: 13
  }), "Sign out of this device\u2026")), React.createElement("button", {
    className: "btn",
    onClick: function onClick() {
      return goSec('m14');
    }
  }, "Sync and files\u2026")), React.createElement(Yn, {
    what: "out",
    label: "Remove your name and all progress from this browser? A copy is kept aside once so you can undo it. Save a progress file first if you have not synced.",
    onYes: signOut
  }), React.createElement(Yn, {
    what: "undo",
    label: "Put back the progress you had before signing out? Anything done on this device since then is replaced.",
    onYes: undo
  }), st.kind === 'out' && React.createElement("div", {
    className: "d text-[11.5px] leading-snug"
  }, "Sign in fills what is empty on this device from your sync copy. It never replaces anything that is already here.")), React.createElement("div", {
    role: "status",
    "aria-live": "polite",
    className: "text-[12.5px] leading-snug ".concat(msg ? msg.ok ? 'g' : 'r' : ''),
    "data-ac-msg": true
  }, msg && msg.t, msg && msg.sync && React.createElement("span", null, " ", React.createElement("button", {
    className: "btn",
    onClick: function onClick() {
      return goSec('m14');
    }
  }, "Open Sync")))))));
}
