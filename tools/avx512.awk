# Blood 0.0.29 and 0.0.30 emit one shared CPU attribute group. Keep it intact and
# attach copies with a different CPU to just the projection and its FMA.
# Do not change instructions, FP attributes or optimization flags.
function reject(message) {
    print "cc-avx512: unsupported Blood IR: " message > "/dev/stderr"
    failed = 1
    exit 1
}

# Find the latch from the FMA call, following its unconditional branch to
# the increment block and then the back edge to the comparison. Block
# numbers can vary across builds. Reject an unfamiliar loop shape.
function write_fma(    latch, back, i) {
    latch = target[call_block]
    back = branch[latch]
    if (calls != 1 || !back || !header || target[latch] != header || comparisons != 1)
        reject("expected a single counted wide_fma loop")
    for (i = 1; i <= count; i++)
        print body[i] (i == back ? ", !llvm.loop !95710" : "")
    in_fma = 0
}

/(#73[12]|!9571[0-3])([^0-9]|$)/ { reject("reserved attribute or metadata ID already in use") }
/^target triple = "x86_64-/ { x86 = 1 }
/^attributes #0 = / {
    if (base || !/"target-cpu"="x86-64-v3"/ || /"target-features"|"prefer-vector-width"/)
        reject("expected the default x86-64-v3 attributes")
    base = $0
}
/^define .*@blood\$rotefabrik_rotefabrik\.encoder\.wide_(project|fma)\$/ {
    if (!/\.wide_(project|fma)\$[a-f0-9]+\(/ || !/ #0 \{$/)
        reject("unexpected projection signature")
    if (/\.wide_project\$/) {
        if (++project != 1 || /alwaysinline|inlinehint/) reject("unexpected wide_project definition")
        sub(/ #0 \{$/, " #731 {")
    } else {
        if (++fma != 1 || !/sret\(\[16 x float\]\)/) reject("expected 16 wide_fma lanes")
        sub(/ #0 \{$/, " #732 {")
        in_fma = 1
    }
}
in_fma {
    body[++count] = $0
    if (/^bb_[0-9]+:$/) block = substr($0, 1, length($0) - 1)
    if (/ = icmp ult i64 /) { comparisons++; header = block }
    if (/ call .*@blood\$std\.f32\.fma\$/) { calls++; call_block = block }
    if (/^  br label %bb_[0-9]+$/) {
        target[block] = substr($0, index($0, "%") + 1)
        branch[block] = count
    }
    if (/^}$/) write_fma()
    next
}
{ print }
END {
    if (failed) exit 1
    if (!x86 || !base || in_fma || (!project && !fma)) reject("incomplete x86-64 projection unit")
    sub(/"target-cpu"="x86-64-v3"/, "\"target-cpu\"=\"x86-64-v4\" \"prefer-vector-width\"=\"512\"", base)
    # Prevent inlining across the v3 dispatch boundary.
    if (project) {
        guarded = base
        sub(/^attributes #0 = \{/, "attributes #731 = { noinline", guarded)
        print guarded
    }
    if (fma) {
        sub(/^attributes #0 = /, "attributes #732 = ", base)
        print base
        print "!95710 = distinct !{!95710, !95711, !95712, !95713}"
        print "!95711 = !{!\"llvm.loop.unroll.disable\"}"
        print "!95712 = !{!\"llvm.loop.vectorize.enable\", i1 true}"
        print "!95713 = !{!\"llvm.loop.vectorize.width\", i32 16}"
    }
}
