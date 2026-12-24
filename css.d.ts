// Lets `tsc` resolve CSS Modules before the first build has written next-env.d.ts.
declare module '*.module.css' {
  const classes: { readonly [name: string]: string };
  export default classes;
}
