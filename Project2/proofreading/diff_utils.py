from diff_match_patch import diff_match_patch


def compare_texts(text1, text2):
    dmp = diff_match_patch()
    diffs = dmp.diff_main(text1, text2)
    dmp.diff_cleanupSemantic(diffs)
    return diffs


def diff_to_html(diffs):
    html_parts = []
    for op, text in diffs:
        if op == 0:
            html_parts.append(f'<span class="diff-equal">{text}</span>')
        elif op == 1:
            html_parts.append(f'<span class="diff-insert">{text}</span>')
        elif op == -1:
            html_parts.append(f'<span class="diff-delete">{text}</span>')
    return ''.join(html_parts).replace('\n', '<br>')


def generate_diff_html(text1, text2):
    diffs = compare_texts(text1, text2)
    return diff_to_html(diffs)
