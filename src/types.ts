export type HtmxSwapStyle =
  | 'innerHTML'
  | 'outerHTML'
  | 'beforebegin'
  | 'afterbegin'
  | 'beforeend'
  | 'afterend'
  | 'delete'
  | 'none'
  | string;

export type HtmxRequestValue =
  | string
  | number
  | boolean
  | null
  | HtmxRequestValue[]
  | { [key: string]: HtmxRequestValue };

export type HtmxRequestValues = Record<string, HtmxRequestValue>;

export type HtmxConfig = {
  get?: string;
  post?: string;
  put?: string;
  patch?: string;
  delete?: string;
  target?: string;
  swap?: HtmxSwapStyle;
  trigger?: string;
  select?: string;
  pushUrl?: string | boolean;
  confirm?: string;
  disable?: boolean;
  encoding?: 'multipart/form-data' | string;
  ext?: string;
  headers?: Record<string, string>;
  vals?: HtmxRequestValues;
  indicator?: string;
  params?: string;
  boost?: boolean;
  on?: string;
  pushHistory?: boolean;
  replaceUrl?: string | boolean;
  selectOob?: string;
  sync?: string;
  validate?: boolean;
  vars?: string;
  wsConnect?: string;
  wsSend?: string;
  sseConnect?: string;
  sseSwap?: string;
};

export type HtmxProps = {
  hxGet?: HtmxConfig['get'];
  hxPost?: HtmxConfig['post'];
  hxPut?: HtmxConfig['put'];
  hxPatch?: HtmxConfig['patch'];
  hxDelete?: HtmxConfig['delete'];
  hxTarget?: HtmxConfig['target'];
  hxSwap?: HtmxConfig['swap'];
  hxTrigger?: HtmxConfig['trigger'];
  hxSelect?: HtmxConfig['select'];
  hxPushUrl?: HtmxConfig['pushUrl'];
  hxConfirm?: HtmxConfig['confirm'];
  hxDisable?: HtmxConfig['disable'];
  hxEncoding?: HtmxConfig['encoding'];
  hxExt?: HtmxConfig['ext'];
  hxHeaders?: HtmxConfig['headers'];
  hxVals?: HtmxConfig['vals'];
  hxIndicator?: HtmxConfig['indicator'];
  hxParams?: HtmxConfig['params'];
  hxBoost?: HtmxConfig['boost'];
  hxOn?: HtmxConfig['on'];
  hxPushHistory?: HtmxConfig['pushHistory'];
  hxReplaceUrl?: HtmxConfig['replaceUrl'];
  hxSelectOob?: HtmxConfig['selectOob'];
  hxSync?: HtmxConfig['sync'];
  hxValidate?: HtmxConfig['validate'];
  hxVars?: HtmxConfig['vars'];
  hxWsConnect?: HtmxConfig['wsConnect'];
  hxWsSend?: HtmxConfig['wsSend'];
  hxSseConnect?: HtmxConfig['sseConnect'];
  hxSseSwap?: HtmxConfig['sseSwap'];
};

export type HtmxEventDetail = {
  elt?: Element;
  target?: Element;
  xhr?: XMLHttpRequest;
  requestConfig?: unknown;
  pathInfo?: unknown;
  successful?: boolean;
  failed?: boolean;
  shouldSwap?: boolean;
  isError?: boolean;
  serverResponse?: string;
  [key: string]: unknown;
};

export type HtmxEvent<TDetail extends HtmxEventDetail = HtmxEventDetail> =
  CustomEvent<TDetail>;

export type HtmxEventHandler<TEvent extends Event = HtmxEvent> = (
  event: TEvent,
) => void;

export type HtmxEvents = {
  onHtmxAfterOnLoad?: HtmxEventHandler;
  onHtmxAfterProcessNode?: HtmxEventHandler;
  onHtmxAfterRequest?: HtmxEventHandler;
  onHtmxAfterSettle?: HtmxEventHandler;
  onHtmxAfterSwap?: HtmxEventHandler;
  onHtmxBeforeCleanupElement?: HtmxEventHandler;
  onHtmxBeforeOnLoad?: HtmxEventHandler;
  onHtmxBeforeProcessNode?: HtmxEventHandler;
  onHtmxBeforeRequest?: HtmxEventHandler;
  onHtmxBeforeSwap?: HtmxEventHandler;
  onHtmxBeforeSend?: HtmxEventHandler;
  onHtmxConfigRequest?: HtmxEventHandler;
  onHtmxConfirm?: HtmxEventHandler;
  onHtmxHistoryCacheError?: HtmxEventHandler;
  onHtmxHistoryCacheMiss?: HtmxEventHandler;
  onHtmxHistoryCacheMissError?: HtmxEventHandler;
  onHtmxHistoryCacheMissLoad?: HtmxEventHandler;
  onHtmxHistoryRestore?: HtmxEventHandler;
  onHtmxHistoryItemCreated?: HtmxEventHandler;
  onHtmxLoad?: HtmxEventHandler;
  onHtmxNoSSESourceError?: HtmxEventHandler;
  onHtmxOnLoadError?: HtmxEventHandler;
  onHtmxOobAfterSwap?: HtmxEventHandler;
  onHtmxOobBeforeSwap?: HtmxEventHandler;
  onHtmxPrompt?: HtmxEventHandler;
  onHtmxPushedIntoHistory?: HtmxEventHandler;
  onHtmxResponseError?: HtmxEventHandler;
  onHtmxSendError?: HtmxEventHandler;
  onHtmxSseError?: HtmxEventHandler;
  onHtmxSseOpen?: HtmxEventHandler;
  onHtmxSwapError?: HtmxEventHandler;
  onHtmxTargetError?: HtmxEventHandler;
  onHtmxTimeout?: HtmxEventHandler;
  onHtmxValidationValidate?: HtmxEventHandler;
  onHtmxValidationFailed?: HtmxEventHandler;
  onHtmxValidationHalted?: HtmxEventHandler;
  onHtmxXhrAbort?: HtmxEventHandler;
  onHtmxXhrLoadend?: HtmxEventHandler;
  onHtmxXhrLoadstart?: HtmxEventHandler;
  onHtmxXhrProgress?: HtmxEventHandler;
};
