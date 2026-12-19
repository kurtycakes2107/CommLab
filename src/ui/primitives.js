// Icon, readouts, sliders, knobs, canvas animation loop
// Recovered from CommsLab v34 (main script lines 339-684).
import * as React from 'react';
import { clamp } from '../core/units.js';
import { icons } from './icons.js';
import { useEffect, useRef } from '../core/react-hooks.js';
import { _objectSpread, _slicedToArray, _toConsumableArray } from '../core/helpers.js';

export function Icon(_ref) {
  var name = _ref.name,
    _ref$size = _ref.size,
    size = _ref$size === void 0 ? 16 : _ref$size,
    _ref$className = _ref.className,
    className = _ref$className === void 0 ? '' : _ref$className,
    _ref$stroke = _ref.stroke,
    stroke = _ref$stroke === void 0 ? 1.8 : _ref$stroke;
  var node = icons[name];
  if (!node) return React.createElement("span", {
    style: {
      width: size,
      height: size,
      display: 'inline-block'
    }
  });
  var kids = Array.isArray(node[0]) ? node : node[2] || [];
  return React.createElement("svg", {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: stroke,
    strokeLinecap: "round",
    strokeLinejoin: "round",
    className: className,
    "aria-hidden": "true"
  }, kids.map(function (_ref2, i) {
    var _ref3 = _slicedToArray(_ref2, 2),
      t = _ref3[0],
      a = _ref3[1];
    return React.createElement(t, _objectSpread({
      key: i
    }, a));
  }));
}
export function M(_ref4) {
  var t = _ref4.t;
  var parts = t.split(/(_\{[^}]*\}|\^\{[^}]*\})/g);
  return React.createElement("span", {
    className: "mono"
  }, parts.map(function (p, i) {
    return p.startsWith('_{') ? React.createElement("sub", {
      key: i
    }, p.slice(2, -1)) : p.startsWith('^{') ? React.createElement("sup", {
      key: i
    }, p.slice(2, -1)) : React.createElement(React.Fragment, {
      key: i
    }, p);
  }));
}
export function SecHead(_ref5) {
  var icon = _ref5.icon,
    title = _ref5.title,
    sub = _ref5.sub,
    right = _ref5.right;
  return React.createElement("div", {
    className: "flex flex-wrap items-center gap-x-3 gap-y-1 px-4 py-3 border-b",
    style: {
      borderColor: 'var(--line)'
    }
  }, React.createElement("span", {
    className: "g"
  }, React.createElement(Icon, {
    name: icon,
    size: 18
  })), React.createElement("h2", {
    className: "m-0 text-[15px] font-semibold tracking-[.14em] uppercase"
  }, title), React.createElement("span", {
    className: "d text-[12px] min-w-0"
  }, sub), React.createElement("div", {
    className: "ml-auto flex flex-wrap gap-2"
  }, right));
}
export function Readout(_ref6) {
  var label = _ref6.label,
    value = _ref6.value,
    unit = _ref6.unit,
    _ref6$color = _ref6.color,
    color = _ref6$color === void 0 ? 'g' : _ref6$color,
    big = _ref6.big,
    hint = _ref6.hint;
  return React.createElement("div", {
    className: "inset px-3 py-2 min-w-0",
    title: hint
  }, React.createElement("div", {
    className: "lab"
  }, label), React.createElement("div", {
    className: "mono ".concat(color, " ").concat(big ? 'text-[22px]' : 'text-[16px]', " leading-tight break-words")
  }, value, unit && React.createElement("span", {
    className: "d text-[12px]"
  }, " ", unit)));
}
export function Slider(_ref7) {
  var id = _ref7.id,
    label = _ref7.label,
    value = _ref7.value,
    min = _ref7.min,
    max = _ref7.max,
    _ref7$step = _ref7.step,
    step = _ref7$step === void 0 ? 1 : _ref7$step,
    _onChange = _ref7.onChange,
    unit = _ref7.unit,
    fmt = _ref7.fmt,
    _ref7$tone = _ref7.tone,
    tone = _ref7$tone === void 0 ? '' : _ref7$tone,
    log = _ref7.log;
  var toS = function toS(v) {
      return log ? Math.log10(v) : v;
    },
    fromS = function fromS(v) {
      return log ? Math.pow(10, v) : v;
    };
  var sv = toS(value),
    smin = toS(min),
    smax = toS(max),
    sstep = log ? 0.01 : step;
  return React.createElement("div", {
    className: "min-w-0"
  }, React.createElement("div", {
    className: "flex justify-between gap-2 items-baseline"
  }, React.createElement("label", {
    htmlFor: id,
    className: "lab"
  }, label), React.createElement("span", {
    className: "mono text-[13px] c whitespace-nowrap"
  }, fmt ? fmt(value) : value, unit && React.createElement("span", {
    className: "d"
  }, " ", unit))), React.createElement("input", {
    id: id,
    type: "range",
    className: tone,
    min: smin,
    max: smax,
    step: sstep,
    value: sv,
    onChange: function onChange(e) {
      var v = fromS(parseFloat(e.target.value));
      if (!log && step >= 1e-9) v = Math.round(v / step) * step;
      _onChange(clamp(+v.toPrecision(10), min, max));
    }
  }));
}
export function Knob(_ref8) {
  var label = _ref8.label,
    value = _ref8.value,
    min = _ref8.min,
    max = _ref8.max,
    step = _ref8.step,
    onChange = _ref8.onChange,
    display = _ref8.display,
    _ref8$size = _ref8.size,
    size = _ref8$size === void 0 ? 108 : _ref8$size,
    _ref8$color = _ref8.color,
    color = _ref8$color === void 0 ? 'var(--green)' : _ref8$color,
    sub = _ref8.sub;
  var ref = useRef(null),
    drag = useRef(null);
  var frac = (value - min) / (max - min),
    ang = -135 + 270 * frac;
  var set = function set(v) {
    return onChange(clamp(+(Math.round(v / step) * step).toPrecision(10), min, max));
  };
  var down = function down(e) {
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = {
      y: e.clientY,
      v: value
    };
  };
  var move = function move(e) {
    if (!drag.current) return;
    var fine = e.shiftKey ? 0.2 : 1;
    set(drag.current.v + (drag.current.y - e.clientY) / 220 * (max - min) * fine);
  };
  var up = function up() {
    drag.current = null;
  };
  var key = function key(e) {
    var st = step * (e.shiftKey ? 10 : 1);
    if (e.key === 'ArrowUp' || e.key === 'ArrowRight') {
      e.preventDefault();
      set(value + st);
    }
    if (e.key === 'ArrowDown' || e.key === 'ArrowLeft') {
      e.preventDefault();
      set(value - st);
    }
    if (e.key === 'PageUp') set(value + (max - min) / 10);
    if (e.key === 'PageDown') set(value - (max - min) / 10);
  };
  var wheel = function wheel(e) {
    e.preventDefault();
    set(value + (e.deltaY < 0 ? 1 : -1) * step * (e.shiftKey ? 1 : Math.max(1, Math.round((max - min) / step / 200))));
  };
  useEffect(function () {
    var el = ref.current;
    if (!el) return;
    var h = function h(e) {
      return wheel(e);
    };
    el.addEventListener('wheel', h, {
      passive: false
    });
    return function () {
      return el.removeEventListener('wheel', h);
    };
  });
  var r = size / 2,
    ticks = _toConsumableArray(Array(21)).map(function (_, i) {
      return -135 + i * 13.5;
    });
  var pt = function pt(a, rad) {
    return [r + rad * Math.sin(a * Math.PI / 180), r - rad * Math.cos(a * Math.PI / 180)];
  };
  return React.createElement("div", {
    className: "flex flex-col items-center gap-1",
    style: {
      width: size + 16
    }
  }, React.createElement("div", {
    className: "lab text-center"
  }, label), React.createElement("svg", {
    ref: ref,
    className: "knob",
    width: size,
    height: size,
    viewBox: "0 0 ".concat(size, " ").concat(size),
    role: "slider",
    tabIndex: 0,
    "aria-label": label,
    "aria-valuemin": min,
    "aria-valuemax": max,
    "aria-valuenow": value,
    "aria-valuetext": display,
    onPointerDown: down,
    onPointerMove: move,
    onPointerUp: up,
    onPointerCancel: up,
    onKeyDown: key
  }, React.createElement("circle", {
    cx: r,
    cy: r,
    r: r - 3,
    fill: "#0e1114",
    stroke: "var(--line)",
    strokeWidth: "2"
  }), ticks.map(function (a, i) {
    var _pt = pt(a, r - 6),
      _pt2 = _slicedToArray(_pt, 2),
      x1 = _pt2[0],
      y1 = _pt2[1],
      _pt3 = pt(a, r - (i % 5 === 0 ? 14 : 10)),
      _pt4 = _slicedToArray(_pt3, 2),
      x2 = _pt4[0],
      y2 = _pt4[1];
    return React.createElement("line", {
      key: i,
      x1: x1,
      y1: y1,
      x2: x2,
      y2: y2,
      stroke: a <= ang ? color : '#3a434d',
      strokeWidth: i % 5 === 0 ? 2 : 1
    });
  }), React.createElement("circle", {
    cx: r,
    cy: r,
    r: r * 0.55,
    fill: "#1d2228",
    stroke: "#39424c",
    strokeWidth: "2"
  }), function () {
    var _pt5 = pt(ang, r * 0.18),
      _pt6 = _slicedToArray(_pt5, 2),
      x1 = _pt6[0],
      y1 = _pt6[1],
      _pt7 = pt(ang, r * 0.5),
      _pt8 = _slicedToArray(_pt7, 2),
      x2 = _pt8[0],
      y2 = _pt8[1];
    return React.createElement("line", {
      x1: x1,
      y1: y1,
      x2: x2,
      y2: y2,
      stroke: color,
      strokeWidth: "3.5",
      strokeLinecap: "round"
    });
  }()), React.createElement("div", {
    className: "mono text-[14px]",
    style: {
      color: color
    }
  }, display), React.createElement("div", {
    className: "flex gap-1"
  }, React.createElement("button", {
    className: "btn",
    "aria-label": label + ' down',
    onClick: function onClick() {
      return set(value - step);
    }
  }, "\u25C0"), React.createElement("button", {
    className: "btn",
    "aria-label": label + ' up',
    onClick: function onClick() {
      return set(value + step);
    }
  }, "\u25B6")), sub && React.createElement("div", {
    className: "d text-[11px] text-center"
  }, sub));
}
// prefers-reduced-motion, live: true while the system asks for less motion.
var REDUCED = null;
function reducedQuery() {
  if (REDUCED === null) {
    try {
      REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)');
    } catch (e) {
      REDUCED = false;
    }
  }
  return REDUCED;
}
function reducedSubscribe(f) {
  var m = reducedQuery();
  if (!m) return function () {};
  m.addEventListener ? m.addEventListener('change', f) : m.addListener(f);
  return function () {
    m.removeEventListener ? m.removeEventListener('change', f) : m.removeListener(f);
  };
}
function reducedSnapshot() {
  var m = reducedQuery();
  return !!(m && m.matches);
}
export function useReducedMotion() {
  return React.useSyncExternalStore(reducedSubscribe, reducedSnapshot, function () {
    return false;
  });
}

// Draws a canvas with draw(g, width, height, timeMs), the way the scopes, spectra and diagrams are animated.
//  - It runs only while the canvas is on or near the screen (IntersectionObserver). A canvas in a module that is not
//    shown, or far down the page, costs nothing: no animation frames, no drawing. (v34 kept every canvas looping.)
//  - With prefers-reduced-motion the picture is not animated. It is drawn once when it appears and redrawn whenever
//    the component renders (a parameter changed) or the canvas is resized: a still frame that still follows the inputs.
export function useCanvasLoop(draw) {
  var fps = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : 30;
  var cv = useRef(null),
    dr = useRef(draw),
    still = useRef(null);
  dr.current = draw;
  var calm = useReducedMotion();
  useEffect(function () {
    var c = cv.current;
    if (!c) return;
    var raf = 0,
      last = 0,
      running = false;
    var paint = function paint(t) {
      var dpr = Math.min(2, window.devicePixelRatio || 1),
        w = c.clientWidth,
        h = c.clientHeight;
      if (!w || !h) return;
      if (c.width !== Math.round(w * dpr) || c.height !== Math.round(h * dpr)) {
        c.width = Math.round(w * dpr);
        c.height = Math.round(h * dpr);
      }
      var g = c.getContext('2d');
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      dr.current(g, w, h, t);
    };
    var loop = function loop(t) {
      if (!running) return;
      raf = requestAnimationFrame(loop);
      if (t - last < 1000 / fps) return;
      last = t;
      paint(t);
    };
    var start = function start() {
      if (running) return;
      running = true;
      raf = requestAnimationFrame(loop);
    };
    var stop = function stop() {
      running = false;
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
    };
    // Without IntersectionObserver the canvas counts as always on screen (paint() skips one that has no size).
    var io = window.IntersectionObserver ? new IntersectionObserver(function (entries) {
      onScreen = entries[entries.length - 1].isIntersecting;
      sync();
    }, {
      rootMargin: '120px'
    }) : null;
    var onScreen = io ? !!(c.clientWidth && c.clientHeight) : true;
    var sync = function sync() {
      if (!onScreen) stop();else if (calm) paint(performance.now());else start();
    };
    still.current = calm ? function () {
      if (onScreen) paint(performance.now());
    } : null;
    var ro = calm && window.ResizeObserver ? new ResizeObserver(function () {
      if (onScreen) paint(performance.now());
    }) : null;
    if (io) io.observe(c);
    if (ro) ro.observe(c);
    sync();
    return function () {
      stop();
      still.current = null;
      if (io) io.disconnect();
      if (ro) ro.disconnect();
    };
  }, [fps, calm]);
  // reduced motion: after every render of the component, show the new state
  useEffect(function () {
    if (still.current) still.current();
  });
  return cv;
}
