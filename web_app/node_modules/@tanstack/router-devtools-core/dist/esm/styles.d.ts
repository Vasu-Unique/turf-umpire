/**
 * Adopts the devtools stylesheet where `el` renders: the given
 * `shadowDOMTarget`, else the shadow root that contains `el`, else the
 * document that owns `el`. Adopted stylesheets are not `<style>` elements, so
 * they need no CSP nonce and no Trusted Types policy.
 */
export declare function attachStyles(el: Element, shadowDOMTarget?: ShadowRoot): void;
