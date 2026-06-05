// Vite's ?inline query — returns the CSS file content as a string
declare module "*?inline" {
  const content: string;
  export default content;
}
