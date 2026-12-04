// Measured v7 speech clock, shared by native playback, sound mix and export.
// See audio/flow-alignment-v7.json for original hashes, word spans and confidence.
export const FLEXI_TIMING=Object.freeze({
 "hi": {
  "duration": 25.930458333333334,
  "goals": [
   {
    "growStart": 0,
    "growEnd": 5.8023,
    "drawStart": 6.3626,
    "drawEnd": 7.7832,
    "holdEnd": 9.784
   },
   {
    "growStart": 9.784,
    "growEnd": 13.2854,
    "drawStart": 13.8456,
    "drawEnd": 15.0461,
    "holdEnd": 15.3662
   },
   {
    "growStart": 15.3662,
    "growEnd": 17.6271,
    "drawStart": 18.3674,
    "drawEnd": 19.3478,
    "holdEnd": 25.930458333333334
   }
  ]
 },
 "gu": {
  "duration": 31.658666666666665,
  "goals": [
   {
    "growStart": 0,
    "growEnd": 6.8641,
    "drawStart": 7.9447,
    "drawEnd": 9.4656,
    "holdEnd": 11.887
   },
   {
    "growStart": 11.887,
    "growEnd": 16.7499,
    "drawStart": 17.5904,
    "drawEnd": 18.7911,
    "holdEnd": 19.2914
   },
   {
    "growStart": 19.2914,
    "growEnd": 21.7528,
    "drawStart": 22.6934,
    "drawEnd": 23.8941,
    "holdEnd": 31.658666666666665
   }
  ]
 }
});
export const PREMIUM_TIMING=Object.freeze({
 "hi": {
  "duration": 10.980041666666667,
  "times": [
   0,
   2.6649,
   4.4682
  ]
 },
 "gu": {
  "duration": 13.178416666666667,
  "times": [
   0,
   3.1845,
   5.1873
  ]
 }
});

// Final v5 MP3 clock. A 3s growth lead-in and 1s first-withdrawal hold
// precede the existing speech. Only trailing silence was trimmed.
export const LEGACY_FLEXI_TIMING=Object.freeze({
 hi:{duration:26.9555,goals:[
  {growStart:0,growEnd:2.9,drawStart:3.44,drawEnd:4.85,holdEnd:6.17},
  {growStart:6.17,growEnd:12.42,drawStart:12.58,drawEnd:13.46,holdEnd:14.46},
  {growStart:14.46,growEnd:19.3,drawStart:19.46,drawEnd:20.55,holdEnd:26.9555}
 ]},
 gu:{duration:27.47175,goals:[
  {growStart:0,growEnd:2.9,drawStart:3.3,drawEnd:4.68,holdEnd:5.83},
  {growStart:5.83,growEnd:12.2,drawStart:12.32,drawEnd:13.191,holdEnd:14.19},
  {growStart:14.19,growEnd:19.2,drawStart:19.37,drawEnd:20.722,holdEnd:27.47175}
 ]}
});
