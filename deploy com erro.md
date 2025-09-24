21:55:05.343 Running build in Washington, D.C., USA (East) – iad1

21:55:05.343 Build machine configuration: 2 cores, 8 GB

21:55:05.373 Cloning github.com/ALexcintra/zapporto-empregos (Branch: main, Commit: d88d830)

21:55:05.394 Skipping build cache, deployment was triggered without cache.

21:55:05.679 Cloning completed: 305.000ms

21:55:05.733 Found .vercelignore

21:55:05.749 Removed 44 ignored files defined in .vercelignore

21:55:05.749   /.git/config

21:55:05.749   /.git/description

21:55:05.749   /.git/FETCH\_HEAD

21:55:05.750   /.git/HEAD

21:55:05.750   /.git/hooks/applypatch-msg.sample

21:55:05.750   /.git/hooks/commit-msg.sample

21:55:05.750   /.git/hooks/fsmonitor-watchman.sample

21:55:05.750   /.git/hooks/post-update.sample

21:55:05.750   /.git/hooks/pre-applypatch.sample

21:55:05.750   /.git/hooks/pre-commit.sample

21:55:05.914 Running "npx vercel-ignore"

21:55:07.208 npm warn exec The following package was not found and will be installed: vercel-ignore@1.0.2

21:55:07.209 

21:55:07.681 > Comparing the GIT SHA to see if this project is affected by the commit...

21:55:07.681 

21:55:07.688 > An error occurred while comparing the commits:

21:55:07.689 

21:55:07.689 Command failed: git rev-parse --show-prefix

21:55:07.690 fatal: not a git repository (or any parent up to mount point /vercel)

21:55:07.690 Stopping at filesystem boundary (GIT\_DISCOVERY\_ACROSS\_FILESYSTEM not set).

21:55:07.690 

21:55:07.690 > Proceeding with build to be safe...

21:55:07.690 

21:55:07.843 Running "vercel build"

21:55:08.266 Vercel CLI 48.1.1

21:55:08.632 Running "install" command: `npm install`...

21:55:11.798 npm warn deprecated @types/socket.io@3.0.2: This is a stub types definition. socket.io provides its own type definitions, so you do not need this installed.

21:55:31.945 

21:55:31.945 > zapportoq@1.0.0 postinstall

21:55:31.945 > prisma generate

21:55:31.945 

21:55:33.224 Prisma schema loaded from prisma/schema.prisma

21:55:33.978 

21:55:33.978 ✔ Generated Prisma Client (v6.16.2) to ./node\_modules/@prisma/client in 315ms

21:55:33.978 

21:55:33.979 Start by importing your Prisma Client (See: https://pris.ly/d/importing-client)

21:55:33.979 

21:55:33.979 Tip: Need your database queries to be 1000x faster? Accelerate offers you that and more: https://pris.ly/tip-2-accelerate

21:55:33.979 

21:55:34.006 

21:55:34.006 added 362 packages, and audited 363 packages in 25s

21:55:34.006 

21:55:34.007 67 packages are looking for funding

21:55:34.007   run `npm fund` for details

21:55:34.018 

21:55:34.018 3 low severity vulnerabilities

21:55:34.018 

21:55:34.018 To address all issues (including breaking changes), run:

21:55:34.018   npm audit fix --force

21:55:34.019 

21:55:34.019 Run `npm audit` for details.

21:55:34.060 Detected Next.js version: 15.5.3

21:55:34.062 Running "npm run build"

21:55:34.169 

21:55:34.169 > zapportoq@1.0.0 build

21:55:34.170 > next build

21:55:34.170 

21:55:34.763 Attention: Next.js now collects completely anonymous telemetry regarding usage.

21:55:34.764 This information is used to shape Next.js' roadmap and prioritize features.

21:55:34.764 You can learn more, including how to opt-out if you'd not like to participate in this anonymous program, by visiting the following URL:

21:55:34.764 https://nextjs.org/telemetry

21:55:34.764 

21:55:34.820    ▲ Next.js 15.5.3

21:55:34.820    - Experiments (use with caution):

21:55:34.820      · optimizePackageImports

21:55:34.821 

21:55:34.918    Creating an optimized production build ...

21:56:02.976 Failed to compile.

21:56:02.976 

21:56:02.976 ./src/app/globals.css.webpack\[javascript/auto]!=!./node\_modules/next/dist/build/webpack/loaders/css-loader/src/index.js??ruleSet\[1].rules\[14].oneOf\[10].use\[2]!./node\_modules/next/dist/build/webpack/loaders/postcss-loader/src/index.js??ruleSet\[1].rules\[14].oneOf\[10].use\[3]!./src/app/globals.css

21:56:02.976 Error: Cannot find module 'autoprefixer'

21:56:02.977 Require stack:

21:56:02.977 - /vercel/path0/node\_modules/next/dist/build/webpack/config/blocks/css/plugins.js

21:56:02.977 - /vercel/path0/node\_modules/next/dist/build/webpack/config/blocks/css/index.js

21:56:02.977 - /vercel/path0/node\_modules/next/dist/build/webpack/config/index.js

21:56:02.977 - /vercel/path0/node\_modules/next/dist/build/webpack-config.js

21:56:02.977 - /vercel/path0/node\_modules/next/dist/build/webpack/plugins/next-trace-entrypoints-plugin.js

21:56:02.977 - /vercel/path0/node\_modules/next/dist/build/collect-build-traces.js

21:56:02.977 - /vercel/path0/node\_modules/next/dist/build/index.js

21:56:02.977 - /vercel/path0/node\_modules/next/dist/cli/next-build.js

21:56:02.977     at Function.<anonymous> (node:internal/modules/cjs/loader:1383:15)

21:56:02.977     at /vercel/path0/node\_modules/next/dist/server/require-hook.js:57:36

21:56:02.977     at Function.resolve (node:internal/modules/helpers:157:19)

21:56:02.977     at loadPlugin (/vercel/path0/node\_modules/next/dist/build/webpack/config/blocks/css/plugins.js:53:32)

21:56:02.978     at /vercel/path0/node\_modules/next/dist/build/webpack/config/blocks/css/plugins.js:185:56

21:56:02.978     at Array.map (<anonymous>)

21:56:02.981     at getPostCssPlugins (/vercel/path0/node\_modules/next/dist/build/webpack/config/blocks/css/plugins.js:185:47)

21:56:02.981     at async /vercel/path0/node\_modules/next/dist/build/webpack/config/blocks/css/index.js:125:36

21:56:02.982     at async /vercel/path0/node\_modules/next/dist/build/webpack/loaders/postcss-loader/src/index.js:52:40

21:56:02.982     at async Span.traceAsyncFn (/vercel/path0/node\_modules/next/dist/trace/trace.js:157:20)

21:56:02.982 

21:56:02.982 Import trace for requested module:

21:56:02.982 ./src/app/globals.css.webpack\[javascript/auto]!=!./node\_modules/next/dist/build/webpack/loaders/css-loader/src/index.js??ruleSet\[1].rules\[14].oneOf\[10].use\[2]!./node\_modules/next/dist/build/webpack/loaders/postcss-loader/src/index.js??ruleSet\[1].rules\[14].oneOf\[10].use\[3]!./src/app/globals.css

21:56:02.982 ./src/app/globals.css

21:56:02.982 

21:56:02.982 ./src/app/globals.css

21:56:02.982 Error: Cannot find module 'autoprefixer'

21:56:02.982 Require stack:

21:56:02.982 - /vercel/path0/node\_modules/next/dist/build/webpack/config/blocks/css/plugins.js

21:56:02.982 - /vercel/path0/node\_modules/next/dist/build/webpack/config/blocks/css/index.js

21:56:02.982 - /vercel/path0/node\_modules/next/dist/build/webpack/config/index.js

21:56:02.982 - /vercel/path0/node\_modules/next/dist/build/webpack-config.js

21:56:02.983 - /vercel/path0/node\_modules/next/dist/build/webpack/plugins/next-trace-entrypoints-plugin.js

21:56:02.985 - /vercel/path0/node\_modules/next/dist/build/collect-build-traces.js

21:56:02.985 - /vercel/path0/node\_modules/next/dist/build/index.js

21:56:02.985 - /vercel/path0/node\_modules/next/dist/cli/next-build.js

21:56:02.985     at Function.<anonymous> (node:internal/modules/cjs/loader:1383:15)

21:56:02.985     at /vercel/path0/node\_modules/next/dist/server/require-hook.js:57:36

21:56:02.985     at Function.resolve (node:internal/modules/helpers:157:19)

21:56:02.985     at loadPlugin (/vercel/path0/node\_modules/next/dist/build/webpack/config/blocks/css/plugins.js:53:32)

21:56:02.986     at /vercel/path0/node\_modules/next/dist/build/webpack/config/blocks/css/plugins.js:185:56

21:56:02.986     at Array.map (<anonymous>)

21:56:02.990     at getPostCssPlugins (/vercel/path0/node\_modules/next/dist/build/webpack/config/blocks/css/plugins.js:185:47)

21:56:02.990     at async /vercel/path0/node\_modules/next/dist/build/webpack/config/blocks/css/index.js:125:36

21:56:02.990     at async /vercel/path0/node\_modules/next/dist/build/webpack/loaders/postcss-loader/src/index.js:52:40

21:56:02.990     at async Span.traceAsyncFn (/vercel/path0/node\_modules/next/dist/trace/trace.js:157:20)

21:56:02.990     at tryRunOrWebpackError (/vercel/path0/node\_modules/next/dist/compiled/webpack/bundle5.js:29:316119)

21:56:02.990     at \_\_webpack\_require\_module\_\_ (/vercel/path0/node\_modules/next/dist/compiled/webpack/bundle5.js:29:131532)

21:56:02.990     at \_\_nested\_webpack\_require\_161494\_\_ (/vercel/path0/node\_modules/next/dist/compiled/webpack/bundle5.js:29:130967)

21:56:02.990     at /vercel/path0/node\_modules/next/dist/compiled/webpack/bundle5.js:29:131824

21:56:02.990     at symbolIterator (/vercel/path0/node\_modules/next/dist/compiled/neo-async/async.js:1:14444)

21:56:02.990     at done (/vercel/path0/node\_modules/next/dist/compiled/neo-async/async.js:1:14824)

21:56:02.990     at Hook.eval \[as callAsync] (eval at create (/vercel/path0/node\_modules/next/dist/compiled/webpack/bundle5.js:14:9224), <anonymous>:15:1)

21:56:02.990     at Hook.CALL\_ASYNC\_DELEGATE \[as \_callAsync] (/vercel/path0/node\_modules/next/dist/compiled/webpack/bundle5.js:14:6378)

21:56:02.990     at /vercel/path0/node\_modules/next/dist/compiled/webpack/bundle5.js:29:130687

21:56:02.990     at symbolIterator (/vercel/path0/node\_modules/next/dist/compiled/neo-async/async.js:1:14402)

21:56:02.990     at timesSync (/vercel/path0/node\_modules/next/dist/compiled/neo-async/async.js:1:5027)

21:56:02.991     at Object.eachLimit (/vercel/path0/node\_modules/next/dist/compiled/neo-async/async.js:1:14208)

21:56:02.991     at /vercel/path0/node\_modules/next/dist/compiled/webpack/bundle5.js:29:130247

21:56:02.991     at symbolIterator (/vercel/path0/node\_modules/next/dist/compiled/neo-async/async.js:1:14444)

21:56:02.991     at timesSync (/vercel/path0/node\_modules/next/dist/compiled/neo-async/async.js:1:5027)

21:56:02.991     at Object.eachLimit (/vercel/path0/node\_modules/next/dist/compiled/neo-async/async.js:1:14208)

21:56:02.991     at /vercel/path0/node\_modules/next/dist/compiled/webpack/bundle5.js:29:129985

21:56:02.991     at symbolIterator (/vercel/path0/node\_modules/next/dist/compiled/neo-async/async.js:1:14444)

21:56:02.991     at done (/vercel/path0/node\_modules/next/dist/compiled/neo-async/async.js:1:14824)

21:56:02.991     at /vercel/path0/node\_modules/next/dist/compiled/webpack/bundle5.js:29:129496

21:56:02.991     at /vercel/path0/node\_modules/next/dist/compiled/webpack/bundle5.js:29:110331

21:56:02.991     at /vercel/path0/node\_modules/next/dist/compiled/webpack/bundle5.js:29:315955

21:56:02.991     at Hook.eval \[as callAsync] (eval at create (/vercel/path0/node\_modules/next/dist/compiled/webpack/bundle5.js:14:9224), <anonymous>:6:1)

21:56:02.991     at Cache.store (/vercel/path0/node\_modules/next/dist/compiled/webpack/bundle5.js:29:16215)

21:56:02.991     at ItemCacheFacade.store (/vercel/path0/node\_modules/next/dist/compiled/webpack/bundle5.js:29:17460)

21:56:02.991     at /vercel/path0/node\_modules/next/dist/compiled/webpack/bundle5.js:29:110318

21:56:02.991     at /vercel/path0/node\_modules/next/dist/compiled/webpack/bundle5.js:29:16169

21:56:02.991     at Hook.eval \[as callAsync] (eval at create (/vercel/path0/node\_modules/next/dist/compiled/webpack/bundle5.js:14:9224), <anonymous>:6:1)

21:56:02.991     at Cache.get (/vercel/path0/node\_modules/next/dist/compiled/webpack/bundle5.js:29:15944)

21:56:02.991     at ItemCacheFacade.get (/vercel/path0/node\_modules/next/dist/compiled/webpack/bundle5.js:29:17292)

21:56:02.991     at Compilation.\_codeGenerationModule (/vercel/path0/node\_modules/next/dist/compiled/webpack/bundle5.js:29:109949)

21:56:02.991     at codeGen (/vercel/path0/node\_modules/next/dist/compiled/webpack/bundle5.js:29:129383)

21:56:02.991     at symbolIterator (/vercel/path0/node\_modules/next/dist/compiled/neo-async/async.js:1:14402)

21:56:02.991     at timesSync (/vercel/path0/node\_modules/next/dist/compiled/neo-async/async.js:1:5027)

21:56:02.991     at Object.eachLimit (/vercel/path0/node\_modules/next/dist/compiled/neo-async/async.js:1:14208)

21:56:02.991     at /vercel/path0/node\_modules/next/dist/compiled/webpack/bundle5.js:29:129630

21:56:02.992     at processQueue (/vercel/path0/node\_modules/next/dist/compiled/webpack/bundle5.js:29:1448645)

21:56:02.992     at process.processTicksAndRejections (node:internal/process/task\_queues:85:11)

21:56:02.992 -- inner error --

21:56:02.992 Error: Cannot find module 'autoprefixer'

21:56:02.992 Require stack:

21:56:02.992 - /vercel/path0/node\_modules/next/dist/build/webpack/config/blocks/css/plugins.js

21:56:02.992 - /vercel/path0/node\_modules/next/dist/build/webpack/config/blocks/css/index.js

21:56:02.992 - /vercel/path0/node\_modules/next/dist/build/webpack/config/index.js

21:56:02.992 - /vercel/path0/node\_modules/next/dist/build/webpack-config.js

21:56:02.992 - /vercel/path0/node\_modules/next/dist/build/webpack/plugins/next-trace-entrypoints-plugin.js

21:56:02.992 - /vercel/path0/node\_modules/next/dist/build/collect-build-traces.js

21:56:02.992 - /vercel/path0/node\_modules/next/dist/build/index.js

21:56:02.992 - /vercel/path0/node\_modules/next/dist/cli/next-build.js

21:56:02.992     at Function.<anonymous> (node:internal/modules/cjs/loader:1383:15)

21:56:02.992     at /vercel/path0/node\_modules/next/dist/server/require-hook.js:57:36

21:56:02.992     at Function.resolve (node:internal/modules/helpers:157:19)

21:56:02.992     at loadPlugin (/vercel/path0/node\_modules/next/dist/build/webpack/config/blocks/css/plugins.js:53:32)

21:56:02.992     at /vercel/path0/node\_modules/next/dist/build/webpack/config/blocks/css/plugins.js:185:56

21:56:02.992     at Array.map (<anonymous>)

21:56:02.992     at getPostCssPlugins (/vercel/path0/node\_modules/next/dist/build/webpack/config/blocks/css/plugins.js:185:47)

21:56:02.992     at async /vercel/path0/node\_modules/next/dist/build/webpack/config/blocks/css/index.js:125:36

21:56:02.992     at async /vercel/path0/node\_modules/next/dist/build/webpack/loaders/postcss-loader/src/index.js:52:40

21:56:02.992     at async Span.traceAsyncFn (/vercel/path0/node\_modules/next/dist/trace/trace.js:157:20)

21:56:02.992     at Object.<anonymous> (/vercel/path0/node\_modules/next/dist/build/webpack/loaders/css-loader/src/index.js??ruleSet\[1].rules\[14].oneOf\[10].use\[2]!/vercel/path0/node\_modules/next/dist/build/webpack/loaders/postcss-loader/src/index.js??ruleSet\[1].rules\[14].oneOf\[10].use\[3]!/vercel/path0/src/app/globals.css:1:7)

21:56:02.992     at /vercel/path0/node\_modules/next/dist/compiled/webpack/bundle5.js:29:962717

21:56:02.992     at Hook.eval \[as call] (eval at create (/vercel/path0/node\_modules/next/dist/compiled/webpack/bundle5.js:14:9002), <anonymous>:7:1)

21:56:02.992     at Hook.CALL\_DELEGATE \[as \_call] (/vercel/path0/node\_modules/next/dist/compiled/webpack/bundle5.js:14:6272)

21:56:02.992     at /vercel/path0/node\_modules/next/dist/compiled/webpack/bundle5.js:29:131565

21:56:02.992     at tryRunOrWebpackError (/vercel/path0/node\_modules/next/dist/compiled/webpack/bundle5.js:29:316073)

21:56:02.992     at \_\_webpack\_require\_module\_\_ (/vercel/path0/node\_modules/next/dist/compiled/webpack/bundle5.js:29:131532)

21:56:02.992     at \_\_nested\_webpack\_require\_161494\_\_ (/vercel/path0/node\_modules/next/dist/compiled/webpack/bundle5.js:29:130967)

21:56:02.992     at /vercel/path0/node\_modules/next/dist/compiled/webpack/bundle5.js:29:131824

21:56:02.993     at symbolIterator (/vercel/path0/node\_modules/next/dist/compiled/neo-async/async.js:1:14444)

21:56:02.993     at done (/vercel/path0/node\_modules/next/dist/compiled/neo-async/async.js:1:14824)

21:56:02.993     at Hook.eval \[as callAsync] (eval at create (/vercel/path0/node\_modules/next/dist/compiled/webpack/bundle5.js:14:9224), <anonymous>:15:1)

21:56:02.993     at Hook.CALL\_ASYNC\_DELEGATE \[as \_callAsync] (/vercel/path0/node\_modules/next/dist/compiled/webpack/bundle5.js:14:6378)

21:56:02.993     at /vercel/path0/node\_modules/next/dist/compiled/webpack/bundle5.js:29:130687

21:56:02.993     at symbolIterator (/vercel/path0/node\_modules/next/dist/compiled/neo-async/async.js:1:14402)

21:56:02.993     at timesSync (/vercel/path0/node\_modules/next/dist/compiled/neo-async/async.js:1:5027)

21:56:02.993     at Object.eachLimit (/vercel/path0/node\_modules/next/dist/compiled/neo-async/async.js:1:14208)

21:56:02.993     at /vercel/path0/node\_modules/next/dist/compiled/webpack/bundle5.js:29:130247

21:56:02.993     at symbolIterator (/vercel/path0/node\_modules/next/dist/compiled/neo-async/async.js:1:14444)

21:56:02.993     at timesSync (/vercel/path0/node\_modules/next/dist/compiled/neo-async/async.js:1:5027)

21:56:02.993     at Object.eachLimit (/vercel/path0/node\_modules/next/dist/compiled/neo-async/async.js:1:14208)

21:56:02.993     at /vercel/path0/node\_modules/next/dist/compiled/webpack/bundle5.js:29:129985

21:56:02.993     at symbolIterator (/vercel/path0/node\_modules/next/dist/compiled/neo-async/async.js:1:14444)

21:56:02.993     at done (/vercel/path0/node\_modules/next/dist/compiled/neo-async/async.js:1:14824)

21:56:02.993     at /vercel/path0/node\_modules/next/dist/compiled/webpack/bundle5.js:29:129496

21:56:02.993     at /vercel/path0/node\_modules/next/dist/compiled/webpack/bundle5.js:29:110331

21:56:02.993     at /vercel/path0/node\_modules/next/dist/compiled/webpack/bundle5.js:29:315955

21:56:02.993     at Hook.eval \[as callAsync] (eval at create (/vercel/path0/node\_modules/next/dist/compiled/webpack/bundle5.js:14:9224), <anonymous>:6:1)

21:56:02.993     at Cache.store (/vercel/path0/node\_modules/next/dist/compiled/webpack/bundle5.js:29:16215)

21:56:02.993     at ItemCacheFacade.store (/vercel/path0/node\_modules/next/dist/compiled/webpack/bundle5.js:29:17460)

21:56:02.993     at /vercel/path0/node\_modules/next/dist/compiled/webpack/bundle5.js:29:110318

21:56:02.993     at /vercel/path0/node\_modules/next/dist/compiled/webpack/bundle5.js:29:16169

21:56:02.993     at Hook.eval \[as callAsync] (eval at create (/vercel/path0/node\_modules/next/dist/compiled/webpack/bundle5.js:14:9224), <anonymous>:6:1)

21:56:02.993     at Cache.get (/vercel/path0/node\_modules/next/dist/compiled/webpack/bundle5.js:29:15944)

21:56:02.993     at ItemCacheFacade.get (/vercel/path0/node\_modules/next/dist/compiled/webpack/bundle5.js:29:17292)

21:56:02.993     at Compilation.\_codeGenerationModule (/vercel/path0/node\_modules/next/dist/compiled/webpack/bundle5.js:29:109949)

21:56:02.993     at codeGen (/vercel/path0/node\_modules/next/dist/compiled/webpack/bundle5.js:29:129383)

21:56:02.993     at symbolIterator (/vercel/path0/node\_modules/next/dist/compiled/neo-async/async.js:1:14402)

21:56:02.993     at timesSync (/vercel/path0/node\_modules/next/dist/compiled/neo-async/async.js:1:5027)

21:56:02.993     at Object.eachLimit (/vercel/path0/node\_modules/next/dist/compiled/neo-async/async.js:1:14208)

21:56:02.994     at /vercel/path0/node\_modules/next/dist/compiled/webpack/bundle5.js:29:129630

21:56:02.994     at processQueue (/vercel/path0/node\_modules/next/dist/compiled/webpack/bundle5.js:29:1448645)

21:56:02.994     at process.processTicksAndRejections (node:internal/process/task\_queues:85:11)

21:56:02.994 

21:56:02.994 Generated code for /vercel/path0/node\_modules/next/dist/build/webpack/loaders/css-loader/src/index.js??ruleSet\[1].rules\[14].oneOf\[10].use\[2]!/vercel/path0/node\_modules/next/dist/build/webpack/loaders/postcss-loader/src/index.js??ruleSet\[1].rules\[14].oneOf\[10].use\[3]!/vercel/path0/src/app/globals.css

21:56:02.994 

21:56:02.994 Import trace for requested module:

21:56:02.994 ./src/app/globals.css

21:56:02.994 

21:56:02.995 

21:56:02.995 > Build failed because of webpack errors

21:56:03.055 Error: Command "npm run build" exited with 1

