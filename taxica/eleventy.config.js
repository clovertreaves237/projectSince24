// Eleventy configuration for the Taxicar site.
//   npm start      -> build + local preview server with live reload (http://localhost:8080/HomePage.html)
//   npm run build  -> plain HTML in _site/ (open the files directly or upload the folder to any host)
export default function (eleventyConfig) {
  // Files copied as-is
  eleventyConfig.addPassthroughCopy("src/img");
  eleventyConfig.addPassthroughCopy("src/pixicar");
  eleventyConfig.addPassthroughCopy("src/js");
  eleventyConfig.addPassthroughCopy("src/*.css");

  return {
    dir: { input: "src", output: "_site", includes: "_includes", data: "_data" },
    // .html pages may use Nunjucks ({% include %}, {{ site.phone }}, ...)
    htmlTemplateEngine: "njk",
    templateFormats: ["html", "njk"],
  };
}
