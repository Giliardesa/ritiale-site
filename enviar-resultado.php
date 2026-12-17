<?php
// Envia o resultado do teste DISC para a pessoa e para o Ritiale.
// Usa a função mail() da Hostinger, sem senha guardada no código.

// ===== CONFIGURAÇÃO =====
$EMAIL_RITIALE = 'giliardesa@gmail.com';            // e-mail que recebe cada resultado (provisório)
$REMETENTE     = 'nao-responda@ritialevisagista.com.br'; // precisa ser um e-mail do domínio
$NOME_REMET    = 'Ritiale Nonato';
$WHATSAPP      = '5531987038199';
// ========================

header('Content-Type: application/json; charset=utf-8');
if ($_SERVER['REQUEST_METHOD'] !== 'POST') { http_response_code(405); echo '{"ok":false}'; exit; }

$d = json_decode(file_get_contents('php://input'), true);
if (!is_array($d)) { http_response_code(400); echo '{"ok":false}'; exit; }
if (!empty($d['site'])) { echo '{"ok":true}'; exit; } // robô preencheu o campo escondido

$nome  = trim(preg_replace('/\s+/', ' ', strip_tags($d['nome'] ?? '')));
$tel   = trim(strip_tags($d['telefone'] ?? ''));
$email = filter_var(trim($d['email'] ?? ''), FILTER_VALIDATE_EMAIL);
$F = ['D','I','S','C'];
$perfil = in_array($d['perfil'] ?? '', $F, true) ? $d['perfil'] : null;
$sec    = in_array($d['secundario'] ?? '', $F, true) ? $d['secundario'] : null;
$pct = [];
foreach ($F as $f) { $pct[$f] = max(0, min(100, (int)($d['pct'][$f] ?? 0))); }
if (mb_strlen($nome) < 3 || !$email || !$perfil || strlen(preg_replace('/\D/', '', $tel)) < 10) {
  http_response_code(422); echo '{"ok":false}'; exit;
}
$nome = mb_substr($nome, 0, 120); $tel = mb_substr($tel, 0, 30);

// limite simples: 5 envios por hora por IP
$ip = $_SERVER['REMOTE_ADDR'] ?? 'x';
$lf = sys_get_temp_dir() . '/disc_' . md5($ip);
$hits = array_filter(explode(',', @file_get_contents($lf) ?: ''), fn($t) => $t > time() - 3600);
if (count($hits) >= 5) { http_response_code(429); echo '{"ok":false}'; exit; }
$hits[] = time(); @file_put_contents($lf, implode(',', $hits));

$NOMES = ['D'=>'Dominância','I'=>'Influência','S'=>'Estabilidade','C'=>'Conformidade'];
$TIPOS = ['D'=>'Executor','I'=>'Comunicador','S'=>'Planejador','C'=>'Analista'];
$CORES = ['D'=>'#d4573f','I'=>'#e2b13c','S'=>'#5fa271','C'=>'#4f86c0'];
$DESC = [
 'D'=>'Você é movido por desafios e resultados. Gosta de decidir rápido, assumir o comando e ver as coisas acontecerem.',
 'I'=>'Você se conecta com facilidade, inspira as pessoas e leva energia para os ambientes por onde passa.',
 'S'=>'Você valoriza harmonia, constância e relações de confiança. É a pessoa com quem todos sabem que podem contar.',
 'C'=>'Você busca precisão, qualidade e lógica. Prefere fazer certo a fazer rápido.'];
$IMG = [
 'D'=>'Linhas firmes e bem definidas, barba com contorno marcado e cortes que transmitem autoridade e objetividade.',
 'I'=>'Mais movimento e textura no cabelo, com ousadia na medida certa para transmitir carisma e proximidade.',
 'S'=>'Formas equilibradas e linhas suaves, que transmitem confiança, serenidade e acolhimento.',
 'C'=>'Acabamento impecável, simetria e elegância discreta, para transmitir competência e credibilidade.'];

$h = fn($s) => htmlspecialchars($s, ENT_QUOTES, 'UTF-8');
$primeiro = explode(' ', $nome)[0];

$barras = '';
foreach ($F as $f) {
  $barras .= '<tr><td style="padding:6px 0;font:14px Arial,sans-serif;color:#f2ebdf;width:150px">'.$f.' · '.$NOMES[$f].'</td>'
   .'<td style="padding:6px 0"><div style="background:#2f2a23;border-radius:6px;height:10px;width:100%"><div style="background:'.$CORES[$f].';border-radius:6px;height:10px;width:'.$pct[$f].'%"></div></div></td>'
   .'<td style="padding:6px 0 6px 10px;font:14px Arial,sans-serif;color:#a89e8f;width:44px;text-align:right">'.$pct[$f].'%</td></tr>';
}

$waTxt = rawurlencode("Olá, Ritiale! Fiz o teste de perfil comportamental e meu perfil é {$NOMES[$perfil]} ({$TIPOS[$perfil]}). Quero agendar minha consultoria.");
$wrap = fn($inner) => '<!DOCTYPE html><html><body style="margin:0;background:#0e0d0b"><table width="100%" cellpadding="0" cellspacing="0" style="background:#0e0d0b"><tr><td align="center" style="padding:28px 14px">'
 .'<table width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background:#15130f;border:1px solid #2f2a23;border-radius:18px"><tr><td style="padding:30px 30px 34px;font:15px/1.6 Arial,sans-serif;color:#f2ebdf">'
 .$inner.'</td></tr></table><p style="font:12px Arial,sans-serif;color:#6f665a;margin:16px 0 0">Ritiale Nonato · Consultoria Visagista · ritialevisagista.com.br</p></td></tr></table></body></html>';

// e-mail para a pessoa
$htmlLead = $wrap(
  '<p style="margin:0 0 6px;color:#d2a865;font-weight:bold">Teste de perfil comportamental</p>'
 .'<h1 style="margin:0 0 14px;font:28px Georgia,serif;color:#f2ebdf">'.$h($primeiro).', seu perfil é <span style="color:'.$CORES[$perfil].'">'.$NOMES[$perfil].'</span> · '.$TIPOS[$perfil].'</h1>'
 .'<p style="margin:0 0 18px;color:#cfc6b8">'.$DESC[$perfil].' Seu segundo fator mais forte é '.$NOMES[$sec].'.</p>'
 .'<table width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 20px">'.$barras.'</table>'
 .'<p style="margin:0 0 6px;color:#d2a865;font-weight:bold">Na sua imagem</p><p style="margin:0 0 24px;color:#cfc6b8">'.$IMG[$perfil].'</p>'
 .'<p style="margin:0 0 18px;color:#cfc6b8">Na consultoria, eu cruzo este resultado com a análise do seu rosto, cabelo e barba para montar uma imagem que comunica quem você é.</p>'
 .'<a href="https://api.whatsapp.com/send?phone='.$WHATSAPP.'&text='.$waTxt.'" style="display:inline-block;background:#d2a865;color:#0e0d0b;text-decoration:none;font-weight:bold;padding:14px 24px;border-radius:99px">Agendar minha consultoria</a>'
 .'<p style="margin:22px 0 0;font-size:12px;color:#6f665a">Este teste é uma ferramenta de autoconhecimento baseada na metodologia DISC e não substitui uma avaliação profissional.</p>');

// e-mail para o Ritiale
$telLink = preg_replace('/\D/', '', $tel);
$htmlRit = $wrap(
  '<p style="margin:0 0 6px;color:#d2a865;font-weight:bold">Novo teste DISC respondido</p>'
 .'<h1 style="margin:0 0 16px;font:26px Georgia,serif">'.$h($nome).'</h1>'
 .'<p style="margin:0 0 4px">Telefone: <a style="color:#ecd3a0" href="https://api.whatsapp.com/send?phone=55'.$telLink.'">'.$h($tel).'</a></p>'
 .'<p style="margin:0 0 18px">E-mail: <a style="color:#ecd3a0" href="mailto:'.$h($email).'">'.$h($email).'</a></p>'
 .'<p style="margin:0 0 12px">Perfil predominante: <b style="color:'.$CORES[$perfil].'">'.$NOMES[$perfil].' ('.$TIPOS[$perfil].')</b>, secundário: <b>'.$NOMES[$sec].'</b></p>'
 .'<table width="100%" cellpadding="0" cellspacing="0">'.$barras.'</table>'
 .'<p style="margin:16px 0 0;font-size:12px;color:#6f665a">Enviado em '.date('d/m/Y H:i').'</p>');

function enviar($para, $assunto, $html, $replyTo, $de, $deNome) {
  $hd  = "MIME-Version: 1.0\r\nContent-Type: text/html; charset=UTF-8\r\n";
  $hd .= 'From: '.mb_encode_mimeheader($deNome, 'UTF-8')." <$de>\r\n";
  $hd .= "Reply-To: $replyTo\r\n";
  return mail($para, mb_encode_mimeheader($assunto, 'UTF-8'), $html, $hd, "-f$de");
}

$ok1 = enviar($email, "Seu resultado do teste de perfil: {$NOMES[$perfil]}", $htmlLead, $EMAIL_RITIALE, $REMETENTE, $NOME_REMET);
$ok2 = enviar($EMAIL_RITIALE, "Teste DISC: {$nome} ({$NOMES[$perfil]})", $htmlRit, $email, $REMETENTE, $NOME_REMET);

// cópia de segurança fora da pasta pública
$csv = dirname(__DIR__) . '/resultados-disc.csv';
$linha = [date('Y-m-d H:i:s'), $nome, $tel, $email, $perfil, $sec, $pct['D'], $pct['I'], $pct['S'], $pct['C']];
$fh = @fopen($csv, 'a'); if ($fh) { fputcsv($fh, $linha, ';'); fclose($fh); }

echo json_encode(['ok' => $ok1]);
