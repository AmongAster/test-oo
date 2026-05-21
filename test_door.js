function main(c) {
    var s = c.getSubject();
    var ui = mappet.createUI(c, "handler").background().closable(true);
    
    var lt = ui.layout();
    // Центрируем основную панель
    lt.current.id("main_frame").rxy(0.5, 0.5).wh(250, 165).anchor(0.5, 0.5);
    
    // Оформление под админ-панель
    lt.graphics().rxy(0, 0).rwh(1, 1).rect(0, 0, 1, 1, 0xff1c1c1c); 
    lt.graphics().rxy(0, 0).rwh(1, 0.15).rect(0, 0, 1, 1, 0xff2d2d2d);
    
    lt.label("§6§lDOOR DATA COLLECTOR").rx(0.5, 0).ry(0.02, 0).anchor(0.5, 0);

    lt.button("§f§lЗАПИСАТЬ КООРДИНАТЫ").id("btnSaveDoor")
      .rx(0.5, 0).ry(0.2, 0).wh(200, 20).anchor(0.5, 0);
    
    // Поле вывода (label() для McLib)
    lt.textarea("").id("outputCode")
      .rx(0.5, 0).ry(0.4, 0).wh(230, 80).anchor(0.5, 0);

    lt.label("§7Наведись на НИЗ двери и нажми кнопку").id("statusLabel")
      .rx(0.5, 0).ry(0.92, 0).anchor(0.5, 1);
    
    s.openUI(ui, true);
}

function handler(c) {
    var s = c.getSubject();
    var uiContext = s.getUIContext();

    if (!uiContext || uiContext.isClosed()) return;

    if (uiContext.getLast() == "btnSaveDoor") {
        var ray = s.rayTrace(10);

        if (ray && ray.isBlock()) {
            var block = ray.getBlock();
            var pPos = s.getPosition();
            
            // Форматируем строго под твой массив: [x, y, z],
            var res = '[' + block.x + ', ' + block.y + ', ' + block.z + '],';

            var output = uiContext.get("outputCode");
            var status = uiContext.get("statusLabel");
            
            if (output) output.label(res);
            if (status) status.label("§a§lГОТОВО! Скопировано в буфер");
            
            // Копируем в буфер обмена
            s.setClipboard(res);
            s.send("§7[§6DoorCollector§7] §fКоординаты " + res + " скопированы!");
            
            uiContext.sendToPlayer(); 
            s.playSound("minecraft:entity.experience_orb.pickup", pPos.x, pPos.y, pPos.z, 0.5, 1.2);
        } else {
            var statusErr = uiContext.get("statusLabel");
            if (statusErr) statusErr.label("§cОшибка: Не вижу блок!");
            uiContext.sendToPlayer();
            s.playSound("minecraft:block.note.bass", s.getPosition().x, s.getPosition().y, s.getPosition().z, 1.0, 0.5);
        }
    }
}