import os
import re

directory = r"c:\Users\galia\Downloads\cooling-system\cooling-system\frontend\src\pages"
components_dir = r"c:\Users\galia\Downloads\cooling-system\cooling-system\frontend\src\components"

replacements = {
    r"#1e293b": "var(--color-text-main)",
    r"#0f172a": "var(--color-text-main)",
    r"#334155": "var(--color-text-main)",
    r"#475569": "var(--color-text-muted)",
    r"#64748b": "var(--color-text-muted)",
    r"#94a3b8": "var(--color-text-muted)",
    r"#f8fafc": "var(--color-bg-app)",
    r"#f1f5f9": "var(--color-border)",
    r"#e2e8f0": "var(--color-border)",
    r"#cbd5e1": "var(--color-border)",
    r"backgroundColor:\s*'white'": "backgroundColor: 'var(--color-surface)'",
    r'backgroundColor:\s*"white"': 'backgroundColor: "var(--color-surface)"',
    r"background:\s*'white'": "background: 'var(--color-surface)'",
}

def process_dir(target_dir):
    if not os.path.exists(target_dir): return
    for root, dirs, files in os.walk(target_dir):
        for file in files:
            if file.endswith(('.js', '.jsx')):
                filepath = os.path.join(root, file)
                with open(filepath, 'r', encoding='utf-8') as f:
                    content = f.read()
                
                original = content
                for pattern, replacement in replacements.items():
                    # We use re.IGNORECASE to capture uppercase hex like #1E293B just in case
                    content = re.sub(pattern, replacement, content, flags=re.IGNORECASE)
                
                if original != content:
                    with open(filepath, 'w', encoding='utf-8') as f:
                        f.write(content)
                    print(f"Updated {file}")

process_dir(directory)
process_dir(components_dir)
print("Finished updates.")
