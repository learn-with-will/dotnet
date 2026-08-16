// Prism core + the languages the .NET lessons use. C# is the primary language
// (`csharp`, alias `cs`); `bash` covers the dotnet CLI and shell commands;
// `json` covers appsettings, API request/response bodies, and launch configs.
// XML (SDK-style `.csproj` project files) uses the `markup` grammar, which is
// bundled in Prism core. Plain `text` fences (console output, folder trees) are
// left unhighlighted.
import Prism from 'prismjs';
import 'prismjs/components/prism-csharp';
import 'prismjs/components/prism-bash';
import 'prismjs/components/prism-json';
import 'prismjs/themes/prism-tomorrow.css';

export default Prism;
