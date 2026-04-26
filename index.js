require('dotenv').config();

const {
    Client,
    GatewayIntentBits,
    PermissionsBitField,
    ActionRowBuilder,
    StringSelectMenuBuilder,
    EmbedBuilder,
    ChannelType,
    ButtonBuilder,
    ButtonStyle
} = require('discord.js');

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent,
        GatewayIntentBits.GuildMembers
    ]
});

// ID DO CARGO SUPORTE
const suporteRoleId = '1497652812702810283';

client.once('ready', async () => {

    console.log(`✅ ${client.user.tag} online!`);

    const guild = client.guilds.cache.get(process.env.GUILD_ID);

    if (!guild) {
        return console.log('❌ Servidor não encontrado.');
    }

    const canalPainel = guild.channels.cache.find(
        c => c.name === '🎫・tickets'
    );

    if (!canalPainel) {
        return console.log('❌ Canal 🎫・tickets não encontrado.');
    }

    // APAGA MENSAGENS ANTIGAS
    const mensagens = await canalPainel.messages.fetch();

    canalPainel.bulkDelete(mensagens, true).catch(() => {});

    // EMBED PAINEL
    const embed = new EmbedBuilder()
        .setTitle('🎫 Central de Atendimento — Balneário City')
        .setDescription(
`🌴 Bem-vindo à Central Oficial da Balneário City Roleplay.

Selecione abaixo o setor desejado para abrir seu atendimento.

🚀 Atendimento rápido
💎 Suporte profissional
🌊 Roleplay imersivo`
        )
        .setColor('#00c8ff')

        // LINK DO BANNER
        .setImage('https://cdn.discordapp.com/attachments/1494813813256618187/1497645498956255416/ChatGPT_Image_25_de_abr._de_2026_08_57_08.png?ex=69ee468f&is=69ecf50f&hm=f983d583d5e2015521c71415ef0dd44d89c2b63f49c7c28b8b026b578de46b5f')

        .setThumbnail(client.user.displayAvatarURL())

        .setFooter({
            text: 'Balneário City Roleplay',
            iconURL: client.user.displayAvatarURL()
        })

        .setTimestamp();

    // MENU DROPDOWN
    const menu = new StringSelectMenuBuilder()
        .setCustomId('ticket-menu')
        .setPlaceholder('Selecione uma opção')
        .addOptions([
            {
                label: 'Suporte',
                description: 'Problemas gerais',
                emoji: '🎫',
                value: 'suporte'
            },
            {
                label: 'Denúncia',
                description: 'Reportar jogador',
                emoji: '🚨',
                value: 'denuncia'
            },
            {
                label: 'Whitelist',
                description: 'Ajuda whitelist',
                emoji: '📝',
                value: 'whitelist'
            },
            {
                label: 'Loja / VIP',
                description: 'Compras e pagamentos',
                emoji: '💎',
                value: 'loja'
            }
        ]);

    const row = new ActionRowBuilder().addComponents(menu);

    // ENVIA PAINEL
    await canalPainel.send({
        embeds: [embed],
        components: [row]
    });

});

client.on('interactionCreate', async interaction => {

    // MENU DROPDOWN
    if (interaction.isStringSelectMenu()) {

        if (interaction.customId === 'ticket-menu') {

            const escolha = interaction.values[0];

            // VERIFICA SE JÁ EXISTE TICKET
            const canalExistente = interaction.guild.channels.cache.find(
                c => c.name === `ticket-${interaction.user.username.toLowerCase()}`
            );

            if (canalExistente) {
                return interaction.reply({
                    content: '❌ Você já possui um ticket aberto.',
                    ephemeral: true
                });
            }

            // CRIA CANAL
            const canal = await interaction.guild.channels.create({
                name: `ticket-${interaction.user.username.toLowerCase()}`,
                type: ChannelType.GuildText,

                permissionOverwrites: [

                    // ESCONDE DE TODOS
                    {
                        id: interaction.guild.id,
                        deny: [PermissionsBitField.Flags.ViewChannel]
                    },

                    // USUÁRIO VÊ
                    {
                        id: interaction.user.id,
                        allow: [
                            PermissionsBitField.Flags.ViewChannel,
                            PermissionsBitField.Flags.SendMessages,
                            PermissionsBitField.Flags.ReadMessageHistory
                        ]
                    },

                    // CARGO SUPORTE VÊ
                    {
                        id: suporteRoleId,
                        allow: [
                            PermissionsBitField.Flags.ViewChannel,
                            PermissionsBitField.Flags.SendMessages,
                            PermissionsBitField.Flags.ReadMessageHistory
                        ]
                    }
                ]
            });

            // BOTÃO FECHAR
            const fechar = new ButtonBuilder()
                .setCustomId('fechar-ticket')
                .setLabel('Fechar Ticket')
                .setEmoji('🔒')
                .setStyle(ButtonStyle.Danger);

            const rowFechar = new ActionRowBuilder()
                .addComponents(fechar);

            // EMBED TICKET
            const embedTicket = new EmbedBuilder()
                .setTitle('🎫 Ticket aberto')
                .setDescription(
`Olá ${interaction.user},

Nossa equipe responderá em breve.

📂 Categoria:
> ${escolha}`
                )
                .setColor('#00c8ff')
                .setThumbnail(client.user.displayAvatarURL())
                .setFooter({
                    text: 'Balneário City Roleplay'
                })
                .setTimestamp();

            // ENVIA TICKET
            canal.send({
                content: `${interaction.user}`,
                embeds: [embedTicket],
                components: [rowFechar]
            });

            interaction.reply({
                content: `✅ Ticket criado: ${canal}`,
                ephemeral: true
            });
        }
    }

    // BOTÃO FECHAR
    if (interaction.isButton()) {

        if (interaction.customId === 'fechar-ticket') {

            // LOGS
            const canalLogs = interaction.guild.channels.cache.find(
                c => c.name === '📋・logs'
            );

            if (canalLogs) {

                const logEmbed = new EmbedBuilder()
                    .setTitle('📋 Ticket Fechado')
                    .setDescription(
`👤 Usuário:
${interaction.user}

📁 Canal:
${interaction.channel.name}`
                    )
                    .setColor('#ff0000')
                    .setTimestamp();

                canalLogs.send({
                    embeds: [logEmbed]
                });
            }

            await interaction.reply({
                content: '🔒 Fechando ticket em 3 segundos...'
            });

            setTimeout(() => {
                interaction.channel.delete().catch(() => {});
            }, 3000);
        }
    }
});

client.login(process.env.TOKEN);