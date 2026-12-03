// Final v5 MP3 clock. A 3s growth lead-in and 1s first-withdrawal hold
// precede the existing speech. Only trailing silence was trimmed.
export const FLEXI_TIMING=Object.freeze({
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
