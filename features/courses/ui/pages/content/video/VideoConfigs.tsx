export const VIDEO_TYPE_OPTIONS = [
  {
    type: "embed",
    label: "Embed Video",
    icon: (
      <i className="ki-duotone ki-youtube fs-1">
        <span className="path1"></span>
        <span className="path2"></span>
      </i>
    )
  },
  {
    type: "upload",
    label: "Upload a File",
    icon: (
      <i className="ki-duotone ki-exit-up fs-1">
        <span className="path1"></span>
        <span className="path2"></span>
      </i>
    )
  },
  {
    type: "record",
    label: "Record a Video",
    icon: (
      <span className="svg-icon svg-icon-primary svg-icon-2x">
                <svg height="24px" viewBox="0 0 26 26" version="1.1">
                    <defs/>
                    <g stroke="none" strokeWidth="1" fill="none" fillRule="evenodd">
                        <rect x="0" y="0" width="26" height="26"/>
                        <rect fill="#99a1b7" x="2" y="6" width="13" height="12" rx="2"/>
                        <path
                          d="M22,8.4142119 L22,15.5857848 C22,16.1380695 21.5522847,16.5857848 21,16.5857848 C20.7347833,16.5857848 20.4804293,16.4804278 20.2928929,16.2928912 L16.7071064,12.7071013 C16.3165823,12.3165768 16.3165826,11.6834118 16.7071071,11.2928877 L20.2928936,7.70710477 C20.683418,7.31658067 21.316583,7.31658098 21.7071071,7.70710546 C21.8946433,7.89464181 22,8.14899558 22,8.4142119 Z"
                          fill="#000000" opacity="0.3"/>
                    </g>
                </svg>
            </span>
    )
  },
  {
    type: "screen",
    label: "Record your Screen",
    icon: (
      <span className="svg-icon svg-icon-primary svg-icon-2x">
                <svg height="24px" viewBox="0 0 26 26" version="1.1">
                    <defs/>
                    <g stroke="none" strokeWidth="1" fill="none" fillRule="evenodd">
                        <rect x="0" y="0" width="24" height="24"/>
                        <path
                          d="M7,15 C7.55228475,15 8,15.4477153 8,16 C8,16.5522847 7.55228475,17 7,17 L6,17 C4.34314575,17 3,15.6568542 3,14 L3,7 C3,5.34314575 4.34314575,4 6,4 L18,4 C19.6568542,4 21,5.34314575 21,7 L21,14 C21,15.6568542 19.6568542,17 18,17 L17,17 C16.4477153,17 16,16.5522847 16,16 C16,15.4477153 16.4477153,15 17,15 L18,15 C18.5522847,15 19,14.5522847 19,14 L19,7 C19,6.44771525 18.5522847,6 18,6 L6,6 C5.44771525,6 5,6.44771525 5,7 L5,14 C5,14.5522847 5.44771525,15 6,15 L7,15 Z"
                          fill="#99a1b7" fillRule="nonzero"/>
                        <polygon fill="#000000" opacity="0.3" points="8 20 16 20 12 15"/>
                    </g>
                </svg>
            </span>
    )
  },
]