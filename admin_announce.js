function main(c) {
    var player = c.getSubject();
    
    if (player.getStates().getNumber("isAdmin") !== 1) {
        return;
    }

    var ui = mappet.createUI(c, "handler").background().closable(true);
    var lt = ui.layout();
    
    lt.current.id("announceMenu").rxy(0.5, 0.5).wh(200, 120).anchor(0.5);
    
    var back = lt.graphics().rxy(0, 0).rwh(1, 1);
    back.rect(0, 0, 1, 1, 0xff151515);
    back.rect(0, 0, 1, 1, 0xffccaa00).h(2);
    back.rect(0, 0, 1, 1, 0xff1a1a1a).h(18);

    lt.label("§e§lАДМИН-ПАНЕЛЬ: §fОПОВЕЩЕНИЕ").rx(0.5, 0).ry(0, 9).wh(150, 10).anchor(0.5).labelAnchor(0.5);
    
    lt.textarea("").id("announceText")
        .rx(0.5, 0).ry(0.5, 0)
        .wh(180, 60).anchor(0.5);
    
    lt.button("§lОТПРАВИТЬ ВСЕМ").id("btnBroadcast")
        .background(0xaa8800)
        .rx(0.5, 0).ry(1, -8)
        .wh(120, 20).anchor(0.5, 1);

    player.openUI(ui);
}

function handler(c) {
    var player = c.getSubject();
    var uiContext = player.getUIContext();
    var data = uiContext.data;
    
    if (uiContext.isClosed()) return;

    if (uiContext.getLast() == "btnBroadcast") {
        var text = data.getString("announceText").trim();
        
        if (text.length < 1) {
            player.send("§cНельзя отправить пустое сообщение!");
            return;
        }

        var players = c.getServer().getAllPlayers();
        var message = "\n§e§m          §r   §e§lОПОВЕЩЕНИЕ  § §e§m          \n\n" +
                      "§f" + text + "\n\n" +
                      "§e§m                                          § §r\n";

        for (var i = 0; i < players.length; i++) {
            var target = players[i];
            target.send(message);
            target.playSound("minecraft:entity.experience_orb.pickup", target.getPosition().x, target.getPosition().y, target.getPosition().z, 1.0, 0.8);
        }

        player.send("§aОповещение успешно разослано всем игрокам.");
        player.closeUI();
    }
}