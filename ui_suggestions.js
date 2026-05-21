function main(c) {
    var player = c.getSubject();
    var pos = player.getPosition();
    
    var ui = mappet.createUI(c, "handler").background().closable(true);
    
    var lt = ui.layout();
    lt.current.id("suggestionMenu").rxy(0.5, 0.5).wh(180, 100).anchor(0.5);
    
    var back = lt.graphics().rxy(0, 0).rwh(1, 1);
    back.rect(0, 0, 1, 1, 0xff191919);
    back.rect(0, 0, 1, 1, 0xff252525).h(18);
    
    lt.label("§lВАШЕ ПОЖЕЛАНИЕ").rx(0.5, 0).ry(0, 9).wh(100, 10).anchor(0.5).labelAnchor(0.5);
    
    lt.textarea("").id("suggestionText")
        .rx(0.5, 0).ry(0.5, -2)
        .wh(160, 45).anchor(0.5);
    
    lt.button("Отправить").id("btnSend")
        .background(0x456c45)
        .rx(0.5, 0).ry(1, -8)
        .wh(80, 16).anchor(0.5, 1);

    player.playSound("mp.sounds:trs.ui.comp_enter", pos.x, pos.y, pos.z, 1.0, 1.3);
    player.openUI(ui);
}

function handler(c) {
    var player = c.getSubject();
    var uiContext = player.getUIContext();
    var pos = player.getPosition();
    
    if (uiContext.isClosed()) return;

    if (uiContext.getLast() == "btnSend") {
        var data = uiContext.data;
        var text = data.getString("suggestionText").trim();
        
        if (text.length < 2) {
            player.sendActionBar("§cНапишите хотя бы пару слов!");
            player.playSound("minecraft:entity.item.break", pos.x, pos.y, pos.z, 0.5, 0.8);
            return;
        }

        var adminName = "M1mdex";
        var admin = c.getServer().getPlayer(adminName);
        
        var message = "\n§6§m          §r §6§lНОВОЕ ПОЖЕЛАНИЕ §r §6§m          \n" +
                      "§7От: §e" + player.getName() + "\n" +
                      "§f§7Просит: §7§f" + text + "\n" +
                      "§6§m                                      §r\n";

        if (admin) {
            admin.send(message);
            admin.playSound("mp.sounds:ui.chat_message", admin.getPosition().x, admin.getPosition().y, admin.getPosition().z, 1, 0.8);
        } else {
            c.getServer().executeCommand("tellraw " + adminName + " {\"text\":\"" + message.replace(/\n/g, "\\n").replace(/"/g, "\\\"") + "\"}");
        }

        player.sendActionBar("§aОтправлено успешно!");
        player.playSound("mp.sounds:trs.ui.skillcheck_done", pos.x, pos.y, pos.z, 1.0, 1.2);
        player.closeUI();
    }
}