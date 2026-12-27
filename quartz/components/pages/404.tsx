import { QuartzComponent, QuartzComponentConstructor, QuartzComponentProps } from "../types"

const NotFound: QuartzComponent = ({ cfg, ctx }: QuartzComponentProps) => {
  const url = new URL(`https://${cfg.baseUrl ?? "example.com"}`)
  const baseDir = ctx.argv.serve ? "/" : url.pathname

  return (
    <article class="popover-hint hell">
      <div class="hell-ground"></div>
      {["left: 6vw", "right: 6vw"].map((side) => (
        <svg class="hell-tube" style={side} viewBox="0 0 120 260" aria-hidden="true">
          <path
            fill="none"
            stroke="#e3221c"
            stroke-width="14"
            stroke-linecap="round"
            d="M56 92Q30 80 10 34M64 92q28-14 46-62"
          />
          <path fill="#e3221c" d="M38 252V26a22 22 0 0 1 44 0v226z" />
          <path fill="none" stroke="#fff" stroke-width="5" d="M48 48q12 14 24 0" />
          <path fill="#15151a" d="M48 26h7v9h-7zm17 0h7v9h-7zM30 246h60v14H30z" />
        </svg>
      ))}
      <div class="hell-sign">
        <h1>there is no page here</h1>
        <p>
          hey you don't seem to be banned. or there was an error. this may have been a mistake. you
          can leave
        </p>
        <a href={baseDir}>Leave</a>
      </div>
      <div class="hell-track" aria-hidden="true">
        {[0, 1].map(() => (
          <svg viewBox="0 0 104 70">
            <path fill="#33323d" d="M8 26h88v30H8z" />
            <path fill="#e9d64a" d="M0 30h10v20H0zm28-20h10v18H28z" />
            <path fill="#0d69ac" d="M40 8h16v20H40z" />
            <path fill="#f5cd30" d="M41-6h14v14H41zm15 18h16v7H56z" />
            <path fill="#e9e9ec" d="m72 20 20-6v12H72z" />
            <path
              fill="#b4b3b8"
              d="M22 52a8 8 0 1 1 0 16 8 8 0 0 1 0-16m30 0a8 8 0 1 1 0 16 8 8 0 0 1 0-16m30 0a8 8 0 1 1 0 16 8 8 0 0 1 0-16"
            />
          </svg>
        ))}
      </div>
      <script
        dangerouslySetInnerHTML={{
          __html: `
          if (typeof fetchData !== "undefined") {
            fetchData.then(function(index) {
              var basePath = document.body.dataset.basepath || "";
              if (basePath.length > 1 && basePath.endsWith("/")) {
                basePath = basePath.slice(0, -1);
              }
              var pathname = window.location.pathname;
              var hasBasePrefix = basePath.length > 1 && pathname.startsWith(basePath);
              if (hasBasePrefix) {
                pathname = pathname.slice(basePath.length);
              }
              if (pathname.startsWith("/")) {
                pathname = pathname.slice(1);
              }
              if (pathname.endsWith("/")) {
                pathname = pathname.slice(0, -1);
              }
              if (pathname.endsWith(".html")) {
                pathname = pathname.slice(0, -5);
              }
              if (pathname.endsWith("/index")) {
                pathname = pathname.slice(0, -6);
              }
              var lowered = pathname.toLowerCase();
              if (lowered !== pathname && index[lowered] != null) {
                var prefix = hasBasePrefix ? basePath : "";
                var target = prefix + (prefix.endsWith("/") ? "" : "/") + lowered;
                window.location.replace(target);
              }
            });
          }
          `,
        }}
      />
    </article>
  )
}

export default (() => NotFound) satisfies QuartzComponentConstructor
