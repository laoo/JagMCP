;-*-asm-*-
; RUN: --gpu --mem $4000:$20
; The GPU loads and stores through addresses whose top byte is set. The data address is 24 bits
; (gpu_mem.v dataddr[23:0]), so the top byte is not taken: $FFF03400 is the local RAM at $F03400.
; Long words and a word with the top bytes $FF and $80; a phrase (STOREP, LOADP, G_HIDATA the high
; long word); the indexed forms (r14+n) and (r15+r0); main RAM through the gateway, a long word and
; a phrase. It first waits in its local RAM until the boot program's 68000 has stopped.
	gpu
	include "jaghard.inc"
	RUN	$F03000
	movei	#200,r0
.wait	subq	#1,r0
	jr	ne,.wait
	nop
	movei	#$f03400,r15
	move	r15,r14
	moveq	#0,r0
	moveq	#8,r1
.clear	store	r0,(r14)
	subq	#1,r1
	jr	ne,.clear
	addq	#4,r14
; local RAM, a long word: stored through $FFF03400, read back through both addresses
	movei	#$fff03400,r14
	movei	#$11223344,r1
	store	r1,(r14)
	load	(r15),r2
	load	(r14),r3
; a word through $80F03404
	movei	#$80f03404,r4
	movei	#$5566,r5
	storew	r5,(r4)
	load	(r15+4),r6
	loadw	(r4),r7
; a phrase through $FFF03408: $F03408 and $F0340C, read back as a phrase and as long words
	movei	#G_HIDATA,r8
	movei	#$99aabbcc,r9
	store	r9,(r8)
	movei	#$fff03408,r10
	movei	#$ddeeff00,r11
	storep	r11,(r10)
	load	(r15+8),r12
	load	(r15+12),r13
	loadp	(r10),r16
	load	(r8),r17
; indexed: base $FFF03400 plus 16, plus r0 = 20
	store	r11,(r14+16)
	moveq	#20,r0
	store	r1,(r14+r0)
	load	(r15+16),r18
	load	(r15+r0),r19
	load	(r14+r0),r20
; main RAM: a long word through $FF004000, a phrase through $FF004008
	movei	#$ff004000,r21
	store	r1,(r21)
	movei	#$ff004008,r22
	store	r1,(r8)
	storep	r11,(r22)
	movei	#$4000,r23
	load	(r23),r24
	load	(r21),r25
	loadp	(r22),r26
	load	(r8),r27
	movei	#G_CTRL,r30
	moveq	#0,r31
.stop	store	r31,(r30)
	jr	.stop
	nop
	END
