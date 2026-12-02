/** Static export: the whole site is plain files in ./out.
 *  inlineCss removes the render-blocking stylesheet request on a first visit. */
export default { output: "export", reactStrictMode: true, experimental: { inlineCss: true } };
