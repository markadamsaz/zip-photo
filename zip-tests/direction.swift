for (prompt, expected) in [("this picture is too dark","Brighten"),("too bright","Darken"),("make it darker","Darken"),("too dim","Brighten"),("underexposed","Brighten"),("overexposed","Darken")] {
    precondition(ZipIntent.tool(prompt)==expected)
}
precondition(ZipIntent.tool("do not darken")==nil)
precondition(ZipIntent.tool("remove background")==nil)
print("PASS 8 direction checks")
