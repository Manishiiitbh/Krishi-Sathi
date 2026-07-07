#!/usr/bin/env node
/**
 * CSS Scoper — wraps all CSS rules inside a parent scope selector
 * so they don't leak into other parts of the merged app.
 *
 * Usage: node scope-css.mjs <inputFile> <scope> <outputFile>
 *
 * Handles:
 * - :root {} → .scope {}  (CSS vars only apply inside scope)
 * - body {} → .scope {}
 * - html {} → .scope {}
 * - * {} → .scope * {}
 * - #root {} → .scope {}
 * - Regular selectors → .scope selector {}
 * - @media queries → @media { .scope selector {} }
 * - @keyframes → left untouched (global, no conflict)
 * - @import → left untouched at top
 */
import { readFileSync, writeFileSync } from 'fs'

const [,, inputFile, scope, outputFile] = process.argv
if (!inputFile || !scope || !outputFile) {
  console.error('Usage: node scope-css.mjs <input> <scope> <output>')
  process.exit(1)
}

const css = readFileSync(inputFile, 'utf8')

// Collect @import statements
const imports = []
const lines = css.split('\n')
let cssBody = ''
let inImport = false

for (const line of lines) {
  if (line.trim().startsWith('@import ')) {
    imports.push(line)
  } else {
    cssBody += line + '\n'
  }
}

// Simple CSS parser that handles nesting correctly
function scopeCSS(input, scopeClass) {
  let result = ''
  let i = 0
  
  while (i < input.length) {
    // Skip whitespace
    if (/\s/.test(input[i])) {
      result += input[i]
      i++
      continue
    }
    
    // Skip comments
    if (input[i] === '/' && input[i+1] === '*') {
      const end = input.indexOf('*/', i + 2)
      if (end === -1) {
        result += input.slice(i)
        break
      }
      result += input.slice(i, end + 2)
      i = end + 2
      continue
    }
    
    // Find the next rule or at-rule
    if (input[i] === '@') {
      // Find what kind of at-rule
      const atRuleMatch = input.slice(i).match(/^@(\w[\w-]*)/)
      if (!atRuleMatch) {
        result += input[i]
        i++
        continue
      }
      
      const atRuleName = atRuleMatch[1].toLowerCase()
      
      if (atRuleName === 'keyframes') {
        // Leave @keyframes untouched
        const braceStart = input.indexOf('{', i)
        if (braceStart === -1) break
        const blockEnd = findMatchingBrace(input, braceStart)
        result += input.slice(i, blockEnd + 1)
        i = blockEnd + 1
        continue
      }
      
      if (atRuleName === 'media') {
        // For @media, scope the contents inside
        const braceStart = input.indexOf('{', i)
        if (braceStart === -1) break
        const mediaHeader = input.slice(i, braceStart + 1)
        const blockEnd = findMatchingBrace(input, braceStart)
        const innerCSS = input.slice(braceStart + 1, blockEnd)
        result += mediaHeader + scopeCSS(innerCSS, scopeClass) + '}'
        i = blockEnd + 1
        continue
      }
      
      // Other at-rules (e.g., @font-face), leave as-is
      const bracePos = input.indexOf('{', i)
      const semiPos = input.indexOf(';', i)
      
      if (semiPos !== -1 && (bracePos === -1 || semiPos < bracePos)) {
        // No-block at-rule
        result += input.slice(i, semiPos + 1)
        i = semiPos + 1
        continue
      }
      
      if (bracePos !== -1) {
        const blockEnd = findMatchingBrace(input, bracePos)
        result += input.slice(i, blockEnd + 1)
        i = blockEnd + 1
        continue
      }
      
      result += input[i]
      i++
      continue
    }
    
    // Regular rule: find selector { ... }
    const braceStart = input.indexOf('{', i)
    if (braceStart === -1) {
      result += input.slice(i)
      break
    }
    
    let selector = input.slice(i, braceStart).trim()
    const blockEnd = findMatchingBrace(input, braceStart)
    const body = input.slice(braceStart + 1, blockEnd)
    
    if (!selector) {
      i = blockEnd + 1
      continue
    }
    
    // Scope the selector
    const scopedSelector = scopeSelector(selector, scopeClass)
    result += scopedSelector + ' {' + body + '}'
    i = blockEnd + 1
  }
  
  return result
}

function scopeSelector(selector, scopeClass) {
  // Handle comma-separated selectors
  return selector.split(',').map(s => {
    s = s.trim()
    if (!s) return s
    
    // Global resets that should be scoped
    if (s === ':root' || s === 'body' || s === 'html' || s === '#root') {
      return '.' + scopeClass
    }
    
    if (s === '*' || s === '*, *::before, *::after') {
      return '.' + scopeClass + ' ' + s
    }
    
    // Pseudo-element on :root/body
    if (s.startsWith(':root ') || s.startsWith('body ')) {
      return '.' + scopeClass + ' ' + s.replace(/^(:root|body)\s*/, '')
    }
    
    // Scrollbar pseudo-elements — scope them
    if (s.startsWith('::-webkit-scrollbar')) {
      return '.' + scopeClass + ' ' + s
    }
    
    // Already scoped or global pseudo-selectors
    if (s.startsWith('.' + scopeClass)) return s
    
    // Normal selector — prefix with scope
    return '.' + scopeClass + ' ' + s
  }).join(',\n')
}

function findMatchingBrace(str, openPos) {
  let depth = 1
  let i = openPos + 1
  while (i < str.length && depth > 0) {
    if (str[i] === '{') depth++
    if (str[i] === '}') depth--
    if (depth > 0) i++
  }
  return i
}

// Run
let scoped = scopeCSS(cssBody, scope)
let output = imports.join('\n') + (imports.length ? '\n\n' : '') + scoped

writeFileSync(outputFile, output, 'utf8')
console.log(`✅ Scoped ${inputFile} → ${outputFile} with .${scope}`)
