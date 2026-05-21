function main(c) {
    var player = c.getSubject();
    var states = player.getStates();

    if (states.getNumber("isAdmin") !== 1) {
        return;
    }

    var currentState = states.getNumber("inspectName");
    var newState = currentState === 1 ? 0 : 1;
    states.setNumber("inspectName", newState);

    var pos = player.getPosition();
    if (newState === 1) {
        player.sendActionBar("§eРежим инспектора: §aВКЛ");
        player.playSound("minecraft:ui.button.click", pos.x, pos.y, pos.z, 0.5, 1.5);
    } else {
        player.sendActionBar("§eРежим инспектора: §cВЫКЛ");
        player.playSound("minecraft:ui.button.click", pos.x, pos.y, pos.z, 0.5, 0.8);
        states.setString("lastRayObject", "");
        player.closeHUD("interact");
    }
}