import path from "node:path";
import { Project } from "ts-morph";
import { AnalyzeCodebaseHealthInput, AnalyzeCodebaseHealthOutput } from "../tools/schemas.js";

export async function analyzeRepositoryHealth(
  input: AnalyzeCodebaseHealthInput,
  maxDepth: number
): Promise<AnalyzeCodebaseHealthOutput> {
  const project = new Project({
    skipFileDependencyResolution: true,
    skipAddingFilesFromTsConfig: true
  });

  project.addSourceFilesAtPaths(input.includeGlobs);
  const sourceFiles = project
    .getSourceFiles()
    .filter((file) => !input.excludeGlobs.some((pattern) => file.getFilePath().includes(pattern.replace(/\*\*/g, ""))))
    .slice(0, input.maxFiles);

  const issues: AnalyzeCodebaseHealthOutput["issues"] = [];
  const adjacency = new Map<string, Set<string>>();
  const indexed = new Set(sourceFiles.map((f) => f.getFilePath()));

  for (const sourceFile of sourceFiles) {
    const filePath = path.relative(input.repoPath, sourceFile.getFilePath());
    const lines = sourceFile.getEndLineNumber();

    if (lines > 500) {
      issues.push({
        type: "large_file",
        file: filePath,
        description: `File has ${lines} lines, above 500 line threshold.`
      });
    }

    for (const fn of sourceFile.getFunctions()) {
      const hasExplicitReturn = fn.getReturnTypeNode() !== undefined;
      const hasAllTypedParams = fn.getParameters().every((parameter) => parameter.getTypeNode() !== undefined);
      if (!hasExplicitReturn || !hasAllTypedParams) {
        issues.push({
          type: "missing_types",
          file: filePath,
          description: `Function '${fn.getName() ?? "anonymous"}' is missing explicit parameter and/or return types.`
        });
      }
    }

    const current = sourceFile.getFilePath();
    const deps = new Set<string>();
    for (const declaration of sourceFile.getImportDeclarations()) {
      const target = declaration.getModuleSpecifierSourceFile();
      if (target && indexed.has(target.getFilePath())) {
        deps.add(target.getFilePath());
      }
    }
    adjacency.set(current, deps);
  }

  const visited = new Set<string>();
  const stack = new Set<string>();

  const visit = (file: string, depth: number): void => {
    if (depth > maxDepth || visited.has(file)) {
      return;
    }
    visited.add(file);
    stack.add(file);

    for (const dep of adjacency.get(file) ?? []) {
      if (stack.has(dep)) {
        issues.push({
          type: "circular_dependency",
          file: path.relative(input.repoPath, file),
          description: `Circular dependency detected with '${path.relative(input.repoPath, dep)}'.`
        });
      } else {
        visit(dep, depth + 1);
      }
    }

    stack.delete(file);
  };

  for (const file of adjacency.keys()) {
    visit(file, 0);
  }

  return {
    summary: `Scanned ${sourceFiles.length} files and found ${issues.length} potential issues.`,
    issues
  };
}
