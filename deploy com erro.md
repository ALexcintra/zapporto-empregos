20:33:09.958 Running build in Washington, D.C., USA (East) – iad1

20:33:09.959 Build machine configuration: 2 cores, 8 GB

20:33:10.019 Cloning github.com/ALexcintra/zapporto-empregos (Branch: main, Commit: 7f31c38)

20:33:10.069 Skipping build cache, deployment was triggered without cache.

20:33:10.708 Cloning completed: 688.000ms

20:33:10.872 Found .vercelignore

20:33:10.886 Removed 43 ignored files defined in .vercelignore

20:33:10.886   /.git/config

20:33:10.886   /.git/description

20:33:10.886   /.git/FETCH\_HEAD

20:33:10.886   /.git/HEAD

20:33:10.886   /.git/hooks/applypatch-msg.sample

20:33:10.886   /.git/hooks/commit-msg.sample

20:33:10.887   /.git/hooks/fsmonitor-watchman.sample

20:33:10.887   /.git/hooks/post-update.sample

20:33:10.887   /.git/hooks/pre-applypatch.sample

20:33:10.887   /.git/hooks/pre-commit.sample

20:33:11.268 Running "npx vercel-ignore"

20:33:14.492 npm warn exec The following package was not found and will be installed: vercel-ignore@1.0.2

20:33:14.493 

20:33:15.062 > Comparing the GIT SHA to see if this project is affected by the commit...

20:33:15.062 

20:33:15.090 > An error occurred while comparing the commits:

20:33:15.090 Command failed: git rev-parse --show-prefix

20:33:15.090 fatal: not a git repository (or any parent up to mount point /vercel)

20:33:15.091 Stopping at filesystem boundary (GIT\_DISCOVERY\_ACROSS\_FILESYSTEM not set).

20:33:15.091 

20:33:15.091 > Proceeding with build to be safe...

20:33:15.091 

20:33:15.520 Running "vercel build"

20:33:16.854 Vercel CLI 48.1.1

20:33:17.845 Running "install" command: `npm install`...

20:33:24.363 npm warn deprecated @types/socket.io@3.0.2: This is a stub types definition. socket.io provides its own type definitions, so you do not need this installed.

20:34:01.900 

20:34:01.900 > zapportoq@1.0.0 postinstall

20:34:01.900 > prisma generate

20:34:01.900 

20:34:04.607 Prisma schema loaded from prisma/schema.prisma

20:34:07.769 

20:34:07.769 ✔ Generated Prisma Client (v6.16.2) to ./node\_modules/@prisma/client in 1.70s

20:34:07.769 

20:34:07.769 Start by importing your Prisma Client (See: https://pris.ly/d/importing-client)

20:34:07.769 

20:34:07.769 Tip: Interested in query caching in just a few lines of code? Try Accelerate today! https://pris.ly/tip-3-accelerate

20:34:07.769 

20:34:08.072 

20:34:08.075 added 362 packages, and audited 363 packages in 50s

20:34:08.076 

20:34:08.077 67 packages are looking for funding

20:34:08.077   run `npm fund` for details

20:34:08.141 

20:34:08.141 3 low severity vulnerabilities

20:34:08.141 

20:34:08.141 To address all issues (including breaking changes), run:

20:34:08.142   npm audit fix --force

20:34:08.142 

20:34:08.142 Run `npm audit` for details.

20:34:08.237 Detected Next.js version: 15.5.3

20:34:08.238 Running "npm run build"

20:34:08.558 

20:34:08.558 > zapportoq@1.0.0 build

20:34:08.559 > next build

20:34:08.559 

20:34:09.651 Attention: Next.js now collects completely anonymous telemetry regarding usage.

20:34:09.652 This information is used to shape Next.js' roadmap and prioritize features.

20:34:09.652 You can learn more, including how to opt-out if you'd not like to participate in this anonymous program, by visiting the following URL:

20:34:09.652 https://nextjs.org/telemetry

20:34:09.653 

20:34:09.703    ▲ Next.js 15.5.3

20:34:09.703    - Experiments (use with caution):

20:34:09.703      · optimizePackageImports

20:34:09.704 

20:34:09.792    Creating an optimized production build ...

20:34:33.778 Failed to compile.

20:34:33.778 

20:34:33.778 ./src/app/globals.css.webpack\[javascript/auto]!=!./node\_modules/next/dist/build/webpack/loaders/css-loader/src/index.js??ruleSet\[1].rules\[14].oneOf\[10].use\[2]!./node\_modules/next/dist/build/webpack/loaders/postcss-loader/src/index.js??ruleSet\[1].rules\[14].oneOf\[10].use\[3]!./src/app/globals.css

20:34:33.778 Error: Cannot find module 'autoprefixer'

20:34:33.778 Require stack:

20:34:33.779 - /vercel/path0/node\_modules/next/dist/build/webpack/config/blocks/css/plugins.js

20:34:33.779 - /vercel/path0/node\_modules/next/dist/build/webpack/config/blocks/css/index.js

20:34:33.779 - /vercel/path0/node\_modules/next/dist/build/webpack/config/index.js

20:34:33.779 - /vercel/path0/node\_modules/next/dist/build/webpack-config.js

20:34:33.779 - /vercel/path0/node\_modules/next/dist/build/webpack/plugins/next-trace-entrypoints-plugin.js

20:34:33.779 - /vercel/path0/node\_modules/next/dist/build/collect-build-traces.js

20:34:33.779 - /vercel/path0/node\_modules/next/dist/build/index.js

20:34:33.779 - /vercel/path0/node\_modules/next/dist/cli/next-build.js

20:34:33.779     at Function.<anonymous> (node:internal/modules/cjs/loader:1383:15)

20:34:33.779     at /vercel/path0/node\_modules/next/dist/server/require-hook.js:57:36

20:34:33.779     at Function.resolve (node:internal/modules/helpers:157:19)

20:34:33.779     at loadPlugin (/vercel/path0/node\_modules/next/dist/build/webpack/config/blocks/css/plugins.js:53:32)

20:34:33.780     at /vercel/path0/node\_modules/next/dist/build/webpack/config/blocks/css/plugins.js:185:56

20:34:33.780     at Array.map (<anonymous>)

20:34:33.780     at getPostCssPlugins (/vercel/path0/node\_modules/next/dist/build/webpack/config/blocks/css/plugins.js:185:47)

20:34:33.780     at async /vercel/path0/node\_modules/next/dist/build/webpack/config/blocks/css/index.js:125:36

20:34:33.780     at async /vercel/path0/node\_modules/next/dist/build/webpack/loaders/postcss-loader/src/index.js:52:40

20:34:33.780     at async Span.traceAsyncFn (/vercel/path0/node\_modules/next/dist/trace/trace.js:157:20)

20:34:33.780 

20:34:33.780 Import trace for requested module:

20:34:33.780 ./src/app/globals.css.webpack\[javascript/auto]!=!./node\_modules/next/dist/build/webpack/loaders/css-loader/src/index.js??ruleSet\[1].rules\[14].oneOf\[10].use\[2]!./node\_modules/next/dist/build/webpack/loaders/postcss-loader/src/index.js??ruleSet\[1].rules\[14].oneOf\[10].use\[3]!./src/app/globals.css

20:34:33.780 ./src/app/globals.css

20:34:33.780 

20:34:33.780 ./src/app/globals.css

20:34:33.780 Error: Cannot find module 'autoprefixer'

20:34:33.780 Require stack:

20:34:33.781 - /vercel/path0/node\_modules/next/dist/build/webpack/config/blocks/css/plugins.js

20:34:33.781 - /vercel/path0/node\_modules/next/dist/build/webpack/config/blocks/css/index.js

20:34:33.781 - /vercel/path0/node\_modules/next/dist/build/webpack/config/index.js

20:34:33.781 - /vercel/path0/node\_modules/next/dist/build/webpack-config.js

20:34:33.781 - /vercel/path0/node\_modules/next/dist/build/webpack/plugins/next-trace-entrypoints-plugin.js

20:34:33.781 - /vercel/path0/node\_modules/next/dist/build/collect-build-traces.js

20:34:33.781 - /vercel/path0/node\_modules/next/dist/build/index.js

20:34:33.781 - /vercel/path0/node\_modules/next/dist/cli/next-build.js

20:34:33.781     at Function.<anonymous> (node:internal/modules/cjs/loader:1383:15)

20:34:33.781     at /vercel/path0/node\_modules/next/dist/server/require-hook.js:57:36

20:34:33.781     at Function.resolve (node:internal/modules/helpers:157:19)

20:34:33.781     at loadPlugin (/vercel/path0/node\_modules/next/dist/build/webpack/config/blocks/css/plugins.js:53:32)

20:34:33.781     at /vercel/path0/node\_modules/next/dist/build/webpack/config/blocks/css/plugins.js:185:56

20:34:33.782     at Array.map (<anonymous>)

20:34:33.782     at getPostCssPlugins (/vercel/path0/node\_modules/next/dist/build/webpack/config/blocks/css/plugins.js:185:47)

20:34:33.782     at async /vercel/path0/node\_modules/next/dist/build/webpack/config/blocks/css/index.js:125:36

20:34:33.782     at async /vercel/path0/node\_modules/next/dist/build/webpack/loaders/postcss-loader/src/index.js:52:40

20:34:33.782     at async Span.traceAsyncFn (/vercel/path0/node\_modules/next/dist/trace/trace.js:157:20)

20:34:33.782     at tryRunOrWebpackError (/vercel/path0/node\_modules/next/dist/compiled/webpack/bundle5.js:29:316119)

20:34:33.782     at \_\_webpack\_require\_module\_\_ (/vercel/path0/node\_modules/next/dist/compiled/webpack/bundle5.js:29:131532)

20:34:33.782     at \_\_nested\_webpack\_require\_161494\_\_ (/vercel/path0/node\_modules/next/dist/compiled/webpack/bundle5.js:29:130967)

20:34:33.782     at /vercel/path0/node\_modules/next/dist/compiled/webpack/bundle5.js:29:131824

20:34:33.782     at symbolIterator (/vercel/path0/node\_modules/next/dist/compiled/neo-async/async.js:1:14444)

20:34:33.782     at done (/vercel/path0/node\_modules/next/dist/compiled/neo-async/async.js:1:14824)

20:34:33.782     at Hook.eval \[as callAsync] (eval at create (/vercel/path0/node\_modules/next/dist/compiled/webpack/bundle5.js:14:9224), <anonymous>:15:1)

20:34:33.783     at Hook.CALL\_ASYNC\_DELEGATE \[as \_callAsync] (/vercel/path0/node\_modules/next/dist/compiled/webpack/bundle5.js:14:6378)

20:34:33.783     at /vercel/path0/node\_modules/next/dist/compiled/webpack/bundle5.js:29:130687

20:34:33.783     at symbolIterator (/vercel/path0/node\_modules/next/dist/compiled/neo-async/async.js:1:14402)

20:34:33.783     at timesSync (/vercel/path0/node\_modules/next/dist/compiled/neo-async/async.js:1:5027)

20:34:33.783     at Object.eachLimit (/vercel/path0/node\_modules/next/dist/compiled/neo-async/async.js:1:14208)

20:34:33.783     at /vercel/path0/node\_modules/next/dist/compiled/webpack/bundle5.js:29:130247

20:34:33.783     at symbolIterator (/vercel/path0/node\_modules/next/dist/compiled/neo-async/async.js:1:14444)

20:34:33.783     at timesSync (/vercel/path0/node\_modules/next/dist/compiled/neo-async/async.js:1:5027)

20:34:33.783     at Object.eachLimit (/vercel/path0/node\_modules/next/dist/compiled/neo-async/async.js:1:14208)

20:34:33.783     at /vercel/path0/node\_modules/next/dist/compiled/webpack/bundle5.js:29:129985

20:34:33.784     at symbolIterator (/vercel/path0/node\_modules/next/dist/compiled/neo-async/async.js:1:14444)

20:34:33.784     at done (/vercel/path0/node\_modules/next/dist/compiled/neo-async/async.js:1:14824)

20:34:33.784     at /vercel/path0/node\_modules/next/dist/compiled/webpack/bundle5.js:29:129496

20:34:33.784     at /vercel/path0/node\_modules/next/dist/compiled/webpack/bundle5.js:29:110331

20:34:33.784     at /vercel/path0/node\_modules/next/dist/compiled/webpack/bundle5.js:29:315955

20:34:33.784     at Hook.eval \[as callAsync] (eval at create (/vercel/path0/node\_modules/next/dist/compiled/webpack/bundle5.js:14:9224), <anonymous>:6:1)

20:34:33.784     at Cache.store (/vercel/path0/node\_modules/next/dist/compiled/webpack/bundle5.js:29:16215)

20:34:33.784     at ItemCacheFacade.store (/vercel/path0/node\_modules/next/dist/compiled/webpack/bundle5.js:29:17460)

20:34:33.784     at /vercel/path0/node\_modules/next/dist/compiled/webpack/bundle5.js:29:110318

20:34:33.784     at /vercel/path0/node\_modules/next/dist/compiled/webpack/bundle5.js:29:16169

20:34:33.784     at Hook.eval \[as callAsync] (eval at create (/vercel/path0/node\_modules/next/dist/compiled/webpack/bundle5.js:14:9224), <anonymous>:6:1)

20:34:33.784     at Cache.get (/vercel/path0/node\_modules/next/dist/compiled/webpack/bundle5.js:29:15944)

20:34:33.784     at ItemCacheFacade.get (/vercel/path0/node\_modules/next/dist/compiled/webpack/bundle5.js:29:17292)

20:34:33.784     at Compilation.\_codeGenerationModule (/vercel/path0/node\_modules/next/dist/compiled/webpack/bundle5.js:29:109949)

20:34:33.784     at codeGen (/vercel/path0/node\_modules/next/dist/compiled/webpack/bundle5.js:29:129383)

20:34:33.784     at symbolIterator (/vercel/path0/node\_modules/next/dist/compiled/neo-async/async.js:1:14402)

20:34:33.784     at timesSync (/vercel/path0/node\_modules/next/dist/compiled/neo-async/async.js:1:5027)

20:34:33.785     at Object.eachLimit (/vercel/path0/node\_modules/next/dist/compiled/neo-async/async.js:1:14208)

20:34:33.785     at /vercel/path0/node\_modules/next/dist/compiled/webpack/bundle5.js:29:129630

20:34:33.785     at processQueue (/vercel/path0/node\_modules/next/dist/compiled/webpack/bundle5.js:29:1448645)

20:34:33.785     at processTicksAndRejections (node:internal/process/task\_queues:85:11)

20:34:33.785     at runNextTicks (node:internal/process/task\_queues:69:3)

20:34:33.785     at process.processImmediate (node:internal/timers:453:9)

20:34:33.785 -- inner error --

20:34:33.785 Error: Cannot find module 'autoprefixer'

20:34:33.785 Require stack:

20:34:33.785 - /vercel/path0/node\_modules/next/dist/build/webpack/config/blocks/css/plugins.js

20:34:33.785 - /vercel/path0/node\_modules/next/dist/build/webpack/config/blocks/css/index.js

20:34:33.785 - /vercel/path0/node\_modules/next/dist/build/webpack/config/index.js

20:34:33.785 - /vercel/path0/node\_modules/next/dist/build/webpack-config.js

20:34:33.785 - /vercel/path0/node\_modules/next/dist/build/webpack/plugins/next-trace-entrypoints-plugin.js

20:34:33.785 - /vercel/path0/node\_modules/next/dist/build/collect-build-traces.js

20:34:33.785 - /vercel/path0/node\_modules/next/dist/build/index.js

20:34:33.785 - /vercel/path0/node\_modules/next/dist/cli/next-build.js

20:34:33.785     at Function.<anonymous> (node:internal/modules/cjs/loader:1383:15)

20:34:33.785     at /vercel/path0/node\_modules/next/dist/server/require-hook.js:57:36

20:34:33.786     at Function.resolve (node:internal/modules/helpers:157:19)

20:34:33.786     at loadPlugin (/vercel/path0/node\_modules/next/dist/build/webpack/config/blocks/css/plugins.js:53:32)

20:34:33.786     at /vercel/path0/node\_modules/next/dist/build/webpack/config/blocks/css/plugins.js:185:56

20:34:33.786     at Array.map (<anonymous>)

20:34:33.786     at getPostCssPlugins (/vercel/path0/node\_modules/next/dist/build/webpack/config/blocks/css/plugins.js:185:47)

20:34:33.786     at async /vercel/path0/node\_modules/next/dist/build/webpack/config/blocks/css/index.js:125:36

20:34:33.786     at async /vercel/path0/node\_modules/next/dist/build/webpack/loaders/postcss-loader/src/index.js:52:40

20:34:33.786     at async Span.traceAsyncFn (/vercel/path0/node\_modules/next/dist/trace/trace.js:157:20)

20:34:33.786     at Object.<anonymous> (/vercel/path0/node\_modules/next/dist/build/webpack/loaders/css-loader/src/index.js??ruleSet\[1].rules\[14].oneOf\[10].use\[2]!/vercel/path0/node\_modules/next/dist/build/webpack/loaders/postcss-loader/src/index.js??ruleSet\[1].rules\[14].oneOf\[10].use\[3]!/vercel/path0/src/app/globals.css:1:7)

20:34:33.786     at /vercel/path0/node\_modules/next/dist/compiled/webpack/bundle5.js:29:962717

20:34:33.786     at Hook.eval \[as call] (eval at create (/vercel/path0/node\_modules/next/dist/compiled/webpack/bundle5.js:14:9002), <anonymous>:7:1)

20:34:33.786     at Hook.CALL\_DELEGATE \[as \_call] (/vercel/path0/node\_modules/next/dist/compiled/webpack/bundle5.js:14:6272)

20:34:33.786     at /vercel/path0/node\_modules/next/dist/compiled/webpack/bundle5.js:29:131565

20:34:33.786     at tryRunOrWebpackError (/vercel/path0/node\_modules/next/dist/compiled/webpack/bundle5.js:29:316073)

20:34:33.786     at \_\_webpack\_require\_module\_\_ (/vercel/path0/node\_modules/next/dist/compiled/webpack/bundle5.js:29:131532)

20:34:33.786     at \_\_nested\_webpack\_require\_161494\_\_ (/vercel/path0/node\_modules/next/dist/compiled/webpack/bundle5.js:29:130967)

20:34:33.787     at /vercel/path0/node\_modules/next/dist/compiled/webpack/bundle5.js:29:131824

20:34:33.787     at symbolIterator (/vercel/path0/node\_modules/next/dist/compiled/neo-async/async.js:1:14444)

20:34:33.787     at done (/vercel/path0/node\_modules/next/dist/compiled/neo-async/async.js:1:14824)

20:34:33.787     at Hook.eval \[as callAsync] (eval at create (/vercel/path0/node\_modules/next/dist/compiled/webpack/bundle5.js:14:9224), <anonymous>:15:1)

20:34:33.787     at Hook.CALL\_ASYNC\_DELEGATE \[as \_callAsync] (/vercel/path0/node\_modules/next/dist/compiled/webpack/bundle5.js:14:6378)

20:34:33.787     at /vercel/path0/node\_modules/next/dist/compiled/webpack/bundle5.js:29:130687

20:34:33.787     at symbolIterator (/vercel/path0/node\_modules/next/dist/compiled/neo-async/async.js:1:14402)

20:34:33.787     at timesSync (/vercel/path0/node\_modules/next/dist/compiled/neo-async/async.js:1:5027)

20:34:33.787     at Object.eachLimit (/vercel/path0/node\_modules/next/dist/compiled/neo-async/async.js:1:14208)

20:34:33.787     at /vercel/path0/node\_modules/next/dist/compiled/webpack/bundle5.js:29:130247

20:34:33.787     at symbolIterator (/vercel/path0/node\_modules/next/dist/compiled/neo-async/async.js:1:14444)

20:34:33.787     at timesSync (/vercel/path0/node\_modules/next/dist/compiled/neo-async/async.js:1:5027)

20:34:33.787     at Object.eachLimit (/vercel/path0/node\_modules/next/dist/compiled/neo-async/async.js:1:14208)

20:34:33.787     at /vercel/path0/node\_modules/next/dist/compiled/webpack/bundle5.js:29:129985

20:34:33.787     at symbolIterator (/vercel/path0/node\_modules/next/dist/compiled/neo-async/async.js:1:14444)

20:34:33.787     at done (/vercel/path0/node\_modules/next/dist/compiled/neo-async/async.js:1:14824)

20:34:33.787     at /vercel/path0/node\_modules/next/dist/compiled/webpack/bundle5.js:29:129496

20:34:33.787     at /vercel/path0/node\_modules/next/dist/compiled/webpack/bundle5.js:29:110331

20:34:33.787     at /vercel/path0/node\_modules/next/dist/compiled/webpack/bundle5.js:29:315955

20:34:33.787     at Hook.eval \[as callAsync] (eval at create (/vercel/path0/node\_modules/next/dist/compiled/webpack/bundle5.js:14:9224), <anonymous>:6:1)

20:34:33.788     at Cache.store (/vercel/path0/node\_modules/next/dist/compiled/webpack/bundle5.js:29:16215)

20:34:33.788     at ItemCacheFacade.store (/vercel/path0/node\_modules/next/dist/compiled/webpack/bundle5.js:29:17460)

20:34:33.788     at /vercel/path0/node\_modules/next/dist/compiled/webpack/bundle5.js:29:110318

20:34:33.788     at /vercel/path0/node\_modules/next/dist/compiled/webpack/bundle5.js:29:16169

20:34:33.788     at Hook.eval \[as callAsync] (eval at create (/vercel/path0/node\_modules/next/dist/compiled/webpack/bundle5.js:14:9224), <anonymous>:6:1)

20:34:33.788     at Cache.get (/vercel/path0/node\_modules/next/dist/compiled/webpack/bundle5.js:29:15944)

20:34:33.788     at ItemCacheFacade.get (/vercel/path0/node\_modules/next/dist/compiled/webpack/bundle5.js:29:17292)

20:34:33.788     at Compilation.\_codeGenerationModule (/vercel/path0/node\_modules/next/dist/compiled/webpack/bundle5.js:29:109949)

20:34:33.788     at codeGen (/vercel/path0/node\_modules/next/dist/compiled/webpack/bundle5.js:29:129383)

20:34:33.788     at symbolIterator (/vercel/path0/node\_modules/next/dist/compiled/neo-async/async.js:1:14402)

20:34:33.788     at timesSync (/vercel/path0/node\_modules/next/dist/compiled/neo-async/async.js:1:5027)

20:34:33.788     at Object.eachLimit (/vercel/path0/node\_modules/next/dist/compiled/neo-async/async.js:1:14208)

20:34:33.788     at /vercel/path0/node\_modules/next/dist/compiled/webpack/bundle5.js:29:129630

20:34:33.788     at processQueue (/vercel/path0/node\_modules/next/dist/compiled/webpack/bundle5.js:29:1448645)

20:34:33.788     at processTicksAndRejections (node:internal/process/task\_queues:85:11)

20:34:33.788     at runNextTicks (node:internal/process/task\_queues:69:3)

20:34:33.788     at process.processImmediate (node:internal/timers:453:9)

20:34:33.788 

20:34:33.788 Generated code for /vercel/path0/node\_modules/next/dist/build/webpack/loaders/css-loader/src/index.js??ruleSet\[1].rules\[14].oneOf\[10].use\[2]!/vercel/path0/node\_modules/next/dist/build/webpack/loaders/postcss-loader/src/index.js??ruleSet\[1].rules\[14].oneOf\[10].use\[3]!/vercel/path0/src/app/globals.css

20:34:33.788 

20:34:33.788 Import trace for requested module:

20:34:33.788 ./src/app/globals.css

20:34:33.789 

20:34:33.797 

20:34:33.798 > Build failed because of webpack errors

20:34:33.856 Error: Command "npm run build" exited with 1

